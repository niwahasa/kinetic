import { z } from "zod";
import { eq, desc, sql, count } from "drizzle-orm";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  users,
  clients,
  staff,
  services,
  portfolio,
  galleryPhotos,
  testimonials,
  blogPosts,
  contactMessages,
  tickets,
  invoices,
  quotations,
  projects,
  siteSettings,
  activityLogs,
  notifications,
} from "@db/schema";

// A gallery image is an existing site path, an http(s) URL, or a compressed
// data URL produced by the dashboard's file upload (resized before saving).
const galleryImageSchema = z
  .string()
  .min(1)
  .max(3_000_000)
  .refine(
    (v) =>
      v.startsWith("/") ||
      v.startsWith("http://") ||
      v.startsWith("https://") ||
      /^data:image\/(jpeg|png|webp|gif);base64,/.test(v),
    { message: "Image must be a path/URL or an uploaded image" },
  );

export const adminRouter = createRouter({
  dashboard: createRouter({
    stats: adminQuery.query(async () => {
      const db = getDb();
      const [
        userCount,
        projectCount,
        messageCount,
        ticketCount,
        blogCount,
        staffCount,
        serviceCount,
        clientCount,
        revenueResult,
      ] = await Promise.all([
        db.select({ count: count() }).from(users),
        db.select({ count: count() }).from(projects),
        db.select({ count: count() }).from(contactMessages),
        db.select({ count: count() }).from(tickets),
        db.select({ count: count() }).from(blogPosts),
        db.select({ count: count() }).from(staff),
        db.select({ count: count() }).from(services),
        db.select({ count: count() }).from(clients),
        db
          .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
          .from(invoices)
          .where(eq(invoices.status, "paid")),
      ]);

      return {
        users: userCount[0]?.count || 0,
        projects: projectCount[0]?.count || 0,
        messages: messageCount[0]?.count || 0,
        tickets: ticketCount[0]?.count || 0,
        blogPosts: blogCount[0]?.count || 0,
        staff: staffCount[0]?.count || 0,
        services: serviceCount[0]?.count || 0,
        clients: clientCount[0]?.count || 0,
        revenue: Number(revenueResult[0]?.total || 0),
      };
    }),

    chartData: adminQuery
      .input(z.object({ period: z.string().optional() }).optional())
      .query(async () => {
        const db = getDb();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyProjects = await db
          .select({
            month: sql<string>`to_char("createdAt", 'YYYY-MM')`,
            count: count(),
          })
          .from(projects)
          .groupBy(sql`to_char("createdAt", 'YYYY-MM')`)
          .orderBy(sql`to_char("createdAt", 'YYYY-MM')`);

        const monthlyRevenue = await db
          .select({
            month: sql<string>`to_char("createdAt", 'YYYY-MM')`,
            total: sql<number>`COALESCE(SUM(amount), 0)`,
          })
          .from(invoices)
          .where(eq(invoices.status, "paid"))
          .groupBy(sql`to_char("createdAt", 'YYYY-MM')`)
          .orderBy(sql`to_char("createdAt", 'YYYY-MM')`);

        return { monthlyProjects, monthlyRevenue };
      }),
  }),

  users: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      return db.select().from(users).orderBy(desc(users.createdAt));
    }),

    updateRole: adminQuery
      .input(z.object({ id: z.number(), role: z.enum(["user", "admin"]) }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.update(users).set({ role: input.role }).where(eq(users.id, input.id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(users).where(eq(users.id, input.id));
        return { success: true };
      }),
  }),

  notifications: createRouter({
    clients: adminQuery.query(async () => {
      const db = getDb();
      return db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
        })
        .from(users)
        .where(eq(users.role, "user"))
        .orderBy(desc(users.createdAt));
    }),

    send: adminQuery
      .input(
        z.object({
          recipient: z.union([z.literal("all"), z.number()]),
          title: z.string().min(1),
          message: z.string().min(1),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const recipients =
          input.recipient === "all"
            ? await db.select({ id: users.id }).from(users).where(eq(users.role, "user"))
            : [{ id: input.recipient }];

        if (recipients.length === 0) {
          return { success: true, sent: 0 };
        }

        await db.insert(notifications).values(
          recipients.map((recipient) => ({
            userId: recipient.id,
            title: input.title,
            message: input.message,
          })),
        );

        return { success: true, sent: recipients.length };
      }),
  }),

  services: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      return db.select().from(services).orderBy(services.order);
    }),

    create: adminQuery
      .input(
        z.object({
          title: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          icon: z.string().optional(),
          features: z.array(z.string()).optional(),
          order: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(services).values(input);
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          slug: z.string().optional(),
          description: z.string().optional(),
          icon: z.string().optional(),
          features: z.array(z.string()).optional(),
          order: z.number().optional(),
          isActive: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(services).set(data).where(eq(services.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(services).where(eq(services.id, input.id));
        return { success: true };
      }),
  }),

  staff: createRouter({
    create: adminQuery
      .input(
        z.object({
          name: z.string().min(1),
          position: z.string().min(1),
          bio: z.string().optional(),
          photo: z.string().optional(),
          linkedin: z.string().optional(),
          email: z.string().optional(),
          order: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(staff).values(input);
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          position: z.string().optional(),
          bio: z.string().optional(),
          photo: z.string().optional(),
          linkedin: z.string().optional(),
          email: z.string().optional(),
          order: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(staff).set(data).where(eq(staff.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(staff).where(eq(staff.id, input.id));
        return { success: true };
      }),
  }),

  portfolio: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      return db.select().from(portfolio).orderBy(desc(portfolio.createdAt));
    }),

    create: adminQuery
      .input(
        z.object({
          title: z.string().min(1),
          slug: z.string().min(1),
          category: z.enum(["web", "mobile", "ai", "networking", "security"]),
          description: z.string().optional(),
          image: z.string().optional(),
          technologies: z.array(z.string()).optional(),
          clientName: z.string().optional(),
          isFeatured: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(portfolio).values(input);
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          slug: z.string().optional(),
          category: z.enum(["web", "mobile", "ai", "networking", "security"]).optional(),
          description: z.string().optional(),
          image: z.string().optional(),
          technologies: z.array(z.string()).optional(),
          clientName: z.string().optional(),
          isFeatured: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(portfolio).set(data).where(eq(portfolio.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(portfolio).where(eq(portfolio.id, input.id));
        return { success: true };
      }),
  }),

  gallery: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      return db
        .select()
        .from(galleryPhotos)
        .orderBy(galleryPhotos.order, desc(galleryPhotos.createdAt));
    }),

    create: adminQuery
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
          category: z.string().optional(),
          image: galleryImageSchema,
          isActive: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const galleryCount = await db
          .select({ count: count() })
          .from(galleryPhotos);
        const nextOrder = (galleryCount[0]?.count || 0) + 1;

        await db.insert(galleryPhotos).values({ ...input, order: nextOrder });
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          category: z.string().optional(),
          image: galleryImageSchema.optional(),
          isActive: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(galleryPhotos).set(data).where(eq(galleryPhotos.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(galleryPhotos).where(eq(galleryPhotos.id, input.id));
        return { success: true };
      }),
  }),

  testimonials: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      return db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
    }),

    create: adminQuery
      .input(
        z.object({
          name: z.string().min(1),
          position: z.string().optional(),
          company: z.string().optional(),
          content: z.string().min(1),
          avatar: z.string().optional(),
          rating: z.number().min(1).max(5).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(testimonials).values(input);
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          position: z.string().optional(),
          company: z.string().optional(),
          content: z.string().optional(),
          avatar: z.string().optional(),
          rating: z.number().optional(),
          isActive: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(testimonials).set(data).where(eq(testimonials.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(testimonials).where(eq(testimonials.id, input.id));
        return { success: true };
      }),
  }),

  blog: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      const posts = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
      return { posts };
    }),

    create: adminQuery
      .input(
        z.object({
          title: z.string().min(1),
          slug: z.string().min(1),
          excerpt: z.string().optional(),
          content: z.string().optional(),
          image: z.string().optional(),
          category: z.string().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        await db.insert(blogPosts).values({
          ...input,
          authorId: ctx.user.id,
        });
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          slug: z.string().optional(),
          excerpt: z.string().optional(),
          content: z.string().optional(),
          image: z.string().optional(),
          category: z.string().optional(),
          isPublished: z.boolean().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(blogPosts).set(data).where(eq(blogPosts.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(blogPosts).where(eq(blogPosts.id, input.id));
        return { success: true };
      }),

    publish: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db
          .update(blogPosts)
          .set({ isPublished: true, publishedAt: new Date() })
          .where(eq(blogPosts.id, input.id));
        return { success: true };
      }),
  }),

  contacts: createRouter({
    list: adminQuery.query(async () => {
      const db = getDb();
      return db
        .select()
        .from(contactMessages)
        .orderBy(desc(contactMessages.createdAt));
    }),

    markRead: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db
          .update(contactMessages)
          .set({ isRead: true })
          .where(eq(contactMessages.id, input.id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(contactMessages).where(eq(contactMessages.id, input.id));
        return { success: true };
      }),
  }),

  tickets: createRouter({
    listAll: adminQuery.query(async () => {
      const db = getDb();
      return db
        .select()
        .from(tickets)
        .orderBy(desc(tickets.createdAt));
    }),

    updateStatus: adminQuery
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["open", "in_progress", "resolved", "closed"]),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db
          .update(tickets)
          .set({ status: input.status })
          .where(eq(tickets.id, input.id));
        return { success: true };
      }),
  }),

  invoices: createRouter({
    create: adminQuery
      .input(
        z.object({
          clientId: z.number(),
          invoiceNumber: z.string().min(1),
          amount: z.string().or(z.number()),
          dueDate: z.string().optional(),
          description: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(invoices).values({
          clientId: input.clientId,
          invoiceNumber: input.invoiceNumber,
          amount: String(input.amount),
          dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
          description: input.description,
        });
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "paid", "overdue", "cancelled"]).optional(),
          amount: z.string().or(z.number()).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        const updateSet: Partial<typeof invoices.$inferInsert> = {
          ...data,
          amount: data.amount !== undefined ? String(data.amount) : undefined,
        };
        if (input.status === "paid") {
          await db
            .update(invoices)
            .set({ ...updateSet, paidAt: new Date() })
            .where(eq(invoices.id, id));
        } else {
          await db.update(invoices).set(updateSet).where(eq(invoices.id, id));
        }
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(invoices).where(eq(invoices.id, input.id));
        return { success: true };
      }),
  }),

  quotations: createRouter({
    create: adminQuery
      .input(
        z.object({
          clientId: z.number(),
          quoteNumber: z.string().min(1),
          title: z.string().min(1),
          amount: z.string().or(z.number()).optional(),
          validUntil: z.string().optional(),
          description: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(quotations).values({
          clientId: input.clientId,
          quoteNumber: input.quoteNumber,
          title: input.title,
          amount: input.amount ? String(input.amount) : undefined,
          validUntil: input.validUntil ? new Date(input.validUntil) : undefined,
          description: input.description,
        });
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          status: z.enum(["draft", "sent", "accepted", "rejected", "expired"]).optional(),
          amount: z.string().or(z.number()).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        const updateSet: Partial<typeof quotations.$inferInsert> = {
          ...data,
          amount: data.amount !== undefined ? String(data.amount) : undefined,
        };
        await db.update(quotations).set(updateSet).where(eq(quotations.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(quotations).where(eq(quotations.id, input.id));
        return { success: true };
      }),
  }),

  projects: createRouter({
    create: adminQuery
      .input(
        z.object({
          clientId: z.number().optional(),
          title: z.string().min(1),
          description: z.string().optional(),
          status: z.enum(["pending", "in_progress", "completed", "on_hold"]).optional(),
          progress: z.number().optional(),
          startDate: z.string().optional(),
          endDate: z.string().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(projects).values({
          clientId: input.clientId,
          title: input.title,
          description: input.description,
          status: input.status,
          progress: input.progress,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        });
        return { success: true };
      }),

    update: adminQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(["pending", "in_progress", "completed", "on_hold"]).optional(),
          progress: z.number().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const { id, ...data } = input;
        await db.update(projects).set(data).where(eq(projects.id, id));
        return { success: true };
      }),

    delete: adminQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.delete(projects).where(eq(projects.id, input.id));
        return { success: true };
      }),
  }),

  settings: createRouter({
    update: adminQuery
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ input }) => {
        const db = getDb();
        const existing = await db
          .select()
          .from(siteSettings)
          .where(eq(siteSettings.key, input.key))
          .limit(1);

        if (existing[0]) {
          await db
            .update(siteSettings)
            .set({ value: input.value })
            .where(eq(siteSettings.key, input.key));
        } else {
          await db.insert(siteSettings).values(input);
        }
        return { success: true };
      }),

    list: adminQuery.query(async () => {
      const db = getDb();
      return db.select().from(siteSettings).orderBy(siteSettings.key);
    }),
  }),

  activityLogs: createRouter({
    list: adminQuery
      .input(z.object({ limit: z.number().default(50) }).optional())
      .query(async ({ input }) => {
        const db = getDb();
        return db
          .select()
          .from(activityLogs)
          .orderBy(desc(activityLogs.createdAt))
          .limit(input?.limit || 50);
      }),
  }),
});
