import { z } from "zod";
import { and, eq, desc } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  clients,
  tickets,
  ticketReplies,
  invoices,
  quotations,
  projects,
  files,
  notifications,
  testimonials,
} from "@db/schema";
import { TRPCError } from "@trpc/server";

export const clientRouter = createRouter({
  getProfile: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const result = await db
      .select()
      .from(clients)
      .where(eq(clients.userId, ctx.user.id))
      .limit(1);
    return result[0] || null;
  }),

  updateProfile: authedQuery
    .input(
      z.object({
        companyName: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const existing = await db
        .select()
        .from(clients)
        .where(eq(clients.userId, ctx.user.id))
        .limit(1);

      if (existing[0]) {
        await db
          .update(clients)
          .set(input)
          .where(eq(clients.id, existing[0].id));
        return { ...existing[0], ...input };
      } else {
        await db.insert(clients).values({
          userId: ctx.user.id,
          ...input,
        });
        const result = await db
          .select()
          .from(clients)
          .where(eq(clients.userId, ctx.user.id))
          .limit(1);
        return result[0];
      }
    }),

  testimonials: createRouter({
    listMine: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      return db
        .select()
        .from(testimonials)
        .where(eq(testimonials.userId, ctx.user.id))
        .orderBy(desc(testimonials.createdAt));
    }),

    submit: authedQuery
      .input(
        z.object({
          position: z.string().optional(),
          company: z.string().optional(),
          content: z.string().min(10, "Please write at least 10 characters."),
          rating: z.number().min(1).max(5).default(5),
          avatar: z.string().url("Please enter a valid image URL.").optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const db = getDb();

        await db.insert(testimonials).values({
          userId: ctx.user.id,
          name: ctx.user.name || "Client",
          position: input.position,
          company: input.company,
          content: input.content,
          rating: input.rating,
          avatar: input.avatar || ctx.user.avatar,
          isActive: true,
        });

        return { success: true };
      }),
  }),

  tickets: createRouter({
    list: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      const clientRecord = await db
        .select()
        .from(clients)
        .where(eq(clients.userId, ctx.user.id))
        .limit(1);

      if (!clientRecord[0]) return [];

      return db
        .select()
        .from(tickets)
        .where(eq(tickets.clientId, clientRecord[0].id))
        .orderBy(desc(tickets.createdAt));
    }),

    create: authedQuery
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
          priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        const clientRecord = await db
          .select()
          .from(clients)
          .where(eq(clients.userId, ctx.user.id))
          .limit(1);

        if (!clientRecord[0]) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Client profile not found",
          });
        }

        await db.insert(tickets).values({
          clientId: clientRecord[0].id,
          title: input.title,
          description: input.description,
          priority: input.priority || "medium",
        });

        return { success: true };
      }),

    getById: authedQuery
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = getDb();
        const ticketResult = await db
          .select()
          .from(tickets)
          .where(eq(tickets.id, input.id))
          .limit(1);

        if (!ticketResult[0]) return null;

        const replies = await db
          .select()
          .from(ticketReplies)
          .where(eq(ticketReplies.ticketId, input.id))
          .orderBy(ticketReplies.createdAt);

        return { ...ticketResult[0], replies };
      }),

    addReply: authedQuery
      .input(
        z.object({
          ticketId: z.number(),
          message: z.string().min(1),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        await db.insert(ticketReplies).values({
          ticketId: input.ticketId,
          userId: ctx.user.id,
          message: input.message,
        });
        return { success: true };
      }),
  }),

  invoices: createRouter({
    list: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      const clientRecord = await db
        .select()
        .from(clients)
        .where(eq(clients.userId, ctx.user.id))
        .limit(1);

      if (!clientRecord[0]) return [];

      return db
        .select()
        .from(invoices)
        .where(eq(invoices.clientId, clientRecord[0].id))
        .orderBy(desc(invoices.createdAt));
    }),
  }),

  quotations: createRouter({
    list: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      const clientRecord = await db
        .select()
        .from(clients)
        .where(eq(clients.userId, ctx.user.id))
        .limit(1);

      if (!clientRecord[0]) return [];

      return db
        .select()
        .from(quotations)
        .where(eq(quotations.clientId, clientRecord[0].id))
        .orderBy(desc(quotations.createdAt));
    }),
  }),

  projects: createRouter({
    list: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      const clientRecord = await db
        .select()
        .from(clients)
        .where(eq(clients.userId, ctx.user.id))
        .limit(1);

      if (!clientRecord[0]) return [];

      return db
        .select()
        .from(projects)
        .where(eq(projects.clientId, clientRecord[0].id))
        .orderBy(desc(projects.createdAt));
    }),
  }),

  files: createRouter({
    list: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      const clientRecord = await db
        .select()
        .from(clients)
        .where(eq(clients.userId, ctx.user.id))
        .limit(1);

      if (!clientRecord[0]) return [];

      return db
        .select()
        .from(files)
        .where(eq(files.clientId, clientRecord[0].id))
        .orderBy(desc(files.createdAt));
    }),
  }),

  notifications: createRouter({
    list: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      return db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, ctx.user.id))
        .orderBy(desc(notifications.createdAt))
        .limit(50);
    }),

    markRead: authedQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        await db
          .update(notifications)
          .set({ isRead: true })
          .where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)));
        return { success: true };
      }),
  }),
});
