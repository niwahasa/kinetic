import { z } from "zod";
import { eq, desc, and, sql } from "drizzle-orm";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  services,
  portfolio,
  galleryPhotos,
  testimonials,
  blogPosts,
  staff,
  contactMessages,
  siteSettings,
} from "@db/schema";

export const publicRouter = createRouter({
  services: createRouter({
    list: publicQuery.query(async () => {
      const db = getDb();
      return db.select().from(services).where(eq(services.isActive, true)).orderBy(services.order);
    }),
    getBySlug: publicQuery
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const db = getDb();
        const result = await db.select().from(services).where(eq(services.slug, input.slug)).limit(1);
        return result[0] || null;
      }),
  }),

  portfolio: createRouter({
    list: publicQuery
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const db = getDb();
        if (input?.category) {
          return db
            .select()
            .from(portfolio)
            .where(
              and(
                eq(portfolio.category, input.category as "web" | "mobile" | "ai" | "networking" | "security"),
              ),
            )
            .orderBy(desc(portfolio.createdAt));
        }
        return db.select().from(portfolio).orderBy(desc(portfolio.createdAt));
      }),
    getBySlug: publicQuery
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const db = getDb();
        const result = await db.select().from(portfolio).where(eq(portfolio.slug, input.slug)).limit(1);
        return result[0] || null;
      }),
  }),

  gallery: createRouter({
    list: publicQuery
      .input(
        z
          .object({
            limit: z.number().min(1).max(50).default(12),
            offset: z.number().min(0).default(0),
          })
          .optional(),
      )
      .query(async ({ input }) => {
        const db = getDb();
        const limit = input?.limit ?? 12;
        const offset = input?.offset ?? 0;
        const [photos, countResult] = await Promise.all([
          db
            .select()
            .from(galleryPhotos)
            .where(eq(galleryPhotos.isActive, true))
            .orderBy(galleryPhotos.order, desc(galleryPhotos.createdAt))
            .limit(limit)
            .offset(offset),
          db
            .select({ count: sql<number>`count(*)::int` })
            .from(galleryPhotos)
            .where(eq(galleryPhotos.isActive, true)),
        ]);
        const total = Number(countResult[0]?.count || 0);
        return {
          photos,
          total,
          nextOffset: offset + photos.length < total ? offset + photos.length : null,
        };
      }),
  }),

  testimonials: createRouter({
    list: publicQuery.query(async () => {
      const db = getDb();
      return db.select().from(testimonials).where(eq(testimonials.isActive, true)).orderBy(desc(testimonials.createdAt));
    }),
  }),

  blog: createRouter({
    list: publicQuery
      .input(
        z.object({
          page: z.number().default(1),
          limit: z.number().default(10),
          category: z.string().optional(),
        }).optional(),
      )
      .query(async ({ input }) => {
        const db = getDb();
        const page = input?.page || 1;
        const limit = input?.limit || 10;
        const offset = (page - 1) * limit;

        let query = db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.isPublished, true))
          .orderBy(desc(blogPosts.publishedAt))
          .limit(limit)
          .offset(offset);

        if (input?.category) {
          query = db
            .select()
            .from(blogPosts)
            .where(and(eq(blogPosts.isPublished, true), eq(blogPosts.category, input.category)))
            .orderBy(desc(blogPosts.publishedAt))
            .limit(limit)
            .offset(offset);
        }

        const posts = await query;

        const countResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(blogPosts)
          .where(eq(blogPosts.isPublished, true));

        return {
          posts,
          total: Number(countResult[0]?.count || 0),
        };
      }),
    getBySlug: publicQuery
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const db = getDb();
        const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, input.slug)).limit(1);
        return result[0] || null;
      }),
  }),

  staff: createRouter({
    list: publicQuery.query(async () => {
      const db = getDb();
      return db.select().from(staff).orderBy(staff.order);
    }),
  }),

  contact: createRouter({
    submit: publicQuery
      .input(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
          subject: z.string().optional(),
          message: z.string().min(1),
        }),
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        await db.insert(contactMessages).values(input);
        return { success: true };
      }),
  }),

  settings: createRouter({
    get: publicQuery
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        const db = getDb();
        const result = await db
          .select()
          .from(siteSettings)
          .where(eq(siteSettings.key, input.key))
          .limit(1);
        return result[0]?.value || null;
      }),
  }),
});
