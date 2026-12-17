import { z } from "zod";
import * as cookie from "cookie";
import crypto from "node:crypto";
import { Session } from "@contracts/constants";
import { getSessionCookieOptions } from "./lib/cookies";
import { createRouter, authedQuery, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users } from "@db/schema";
import { eq, and } from "drizzle-orm";
import { hashPassword, verifyPassword } from "./sso/hash";
import { signSessionToken } from "./sso/session";
import { TRPCError } from "@trpc/server";

export const authRouter = createRouter({
  me: authedQuery.query((opts) => opts.ctx.user),
  logout: authedQuery.mutation(async ({ ctx }) => {
    const opts = getSessionCookieOptions(ctx.req.headers);
    ctx.resHeaders.append(
      "set-cookie",
      cookie.serialize(Session.cookieName, "", {
        httpOnly: opts.httpOnly,
        path: opts.path,
        sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
        secure: opts.secure,
        maxAge: 0,
      }),
    );
    return { success: true };
  }),
  updateProfile: authedQuery
    .input(
      z.object({
        name: z.string().optional(),
        avatar: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db
        .update(users)
        .set(input)
        .where(eq(users.id, ctx.user.id));
      return { ...ctx.user, ...input };
    }),
  register: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8, "Password must be at least 8 characters"),
        name: z.string().min(2, "Name must be at least 2 characters"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email));

      if (existing.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Email already registered.",
        });
      }

      const passwordHash = await hashPassword(input.password);
      const unionId = `local:${crypto.randomUUID()}`;

      // Insert new user and return the row (MySQL's insertId isn't available
      // with Neon's HTTP driver, so use RETURNING instead).
      const inserted = await db
        .insert(users)
        .values({
          unionId,
          email: input.email,
          name: input.name,
          passwordHash,
          role: "user",
        })
        .returning();

      const user = inserted[0];
      if (!user) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to register user.",
        });
      }

      // Set session cookie
      const token = await signSessionToken({
        unionId: user.unionId,
        clientId: "local",
      });

      const opts = getSessionCookieOptions(ctx.req.headers);
      ctx.resHeaders.append(
        "set-cookie",
        cookie.serialize(Session.cookieName, token, {
          httpOnly: opts.httpOnly,
          path: opts.path,
          sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
          secure: opts.secure,
          maxAge: Session.maxAgeMs / 1000,
        }),
      );

      return user;
    }),
  login: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(1, "Password is required"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      let existing;

      try {
        existing = await db
          .select()
          .from(users)
          .where(eq(users.email, input.email));
      } catch (error) {
        console.error("[AUTH] Database lookup failed", error);
        throw new TRPCError({
          code: "SERVICE_UNAVAILABLE",
          message: "Database temporarily unavailable. Please try again shortly.",
        });
      }

      const user = existing[0];
      if (!user || !user.passwordHash) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password.",
        });
      }

      const valid = await verifyPassword(input.password, user.passwordHash);
      if (!valid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password.",
        });
      }

      // Update last sign in
      await db
        .update(users)
        .set({ lastSignInAt: new Date() })
        .where(eq(users.id, user.id));

      // Set session cookie
      const token = await signSessionToken({
        unionId: user.unionId,
        clientId: "local",
      });

      const opts = getSessionCookieOptions(ctx.req.headers);
      ctx.resHeaders.append(
        "set-cookie",
        cookie.serialize(Session.cookieName, token, {
          httpOnly: opts.httpOnly,
          path: opts.path,
          sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
          secure: opts.secure,
          maxAge: Session.maxAgeMs / 1000,
        }),
      );

      return user;
    }),
  forgotPassword: publicQuery
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email));

      const user = existing[0];
      if (!user) {
        console.warn(`[AUTH] Password reset requested for non-existent email: ${input.email}`);
        return { success: true };
      }

      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetTokenExpires = new Date(Date.now() + 3600 * 1000); // 1 hour

      await db
        .update(users)
        .set({ resetToken, resetTokenExpires })
        .where(eq(users.id, user.id));

      const isDev = process.env.NODE_ENV !== "production";
      const devHost = "http://localhost:3000";
      const resetLink = `${devHost}/reset-password?token=${resetToken}&email=${encodeURIComponent(input.email)}`;

      console.log("\n==========================================");
      console.log(`[AUTH] PASSWORD RESET FOR: ${input.email}`);
      console.log(`[AUTH] Reset Link: ${resetLink}`);
      console.log("==========================================\n");

      return {
        success: true,
        resetToken: isDev ? resetToken : undefined,
        resetLink: isDev ? resetLink : undefined,
      };
    }),
  resetPassword: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        token: z.string(),
        password: z.string().min(8, "Password must be at least 8 characters"),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db
        .select()
        .from(users)
        .where(and(eq(users.email, input.email), eq(users.resetToken, input.token)));

      const user = existing[0];
      if (!user || !user.resetTokenExpires || user.resetTokenExpires.getTime() < Date.now()) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired reset token.",
        });
      }

      const passwordHash = await hashPassword(input.password);

      await db
        .update(users)
        .set({
          passwordHash,
          resetToken: null,
          resetTokenExpires: null,
        })
        .where(eq(users.id, user.id));

      return { success: true };
    }),
});

