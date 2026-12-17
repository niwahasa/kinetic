import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { env } from "../lib/env";
import { getDb } from "../queries/connection";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";
import { signSessionToken } from "./session";
import { getSessionCookieOptions } from "../lib/cookies";
import { Session } from "@contracts/constants";

/**
 * Initiates the Google OAuth login flow.
 */
export async function handleGoogleRedirect(c: Context) {
  if (!env.googleClientId || !env.googleClientSecret) {
    return c.json(
      {
        error:
          "Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
      },
      500,
    );
  }

  const redirectUri = `${new URL(c.req.url).origin}/api/auth/google/callback`;
  const state = crypto.randomUUID();

  setCookie(c, "google_oauth_state", state, {
    ...getSessionCookieOptions(c.req.raw.headers),
    httpOnly: true,
    maxAge: 600,
  });

  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    new URLSearchParams({
      client_id: env.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state,
    }).toString();

  return c.redirect(googleAuthUrl);
}

/**
 * Handles Google's OAuth 2.0 callback redirect.
 */
export async function handleGoogleCallback(c: Context) {
  const code = c.req.query("code");
  const state = c.req.query("state");
  const oauthError = c.req.query("error");

  if (oauthError) {
    setCookie(c, "google_oauth_state", "", { maxAge: 0, path: "/" });
    return c.redirect("/login", 302);
  }

  const savedState = getCookie(c, "google_oauth_state");
  if (!state || !savedState || state !== savedState) {
    return c.json({ error: "Invalid OAuth state" }, 400);
  }

  setCookie(c, "google_oauth_state", "", { maxAge: 0, path: "/" });

  if (!code) {
    return c.json({ error: "Authorization code missing" }, 400);
  }

  try {
    let email = "";
    let name = "";
    let avatar = "";
    let googleSub = "";

    const redirectUri = `${new URL(c.req.url).origin}/api/auth/google/callback`;

    const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
          code,
          client_id: env.googleClientId,
          client_secret: env.googleClientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }).toString(),
      });

      if (!tokenResp.ok) {
        const text = await tokenResp.text();
        throw new Error(`Google token exchange failed: ${text}`);
      }

      const tokens = await tokenResp.json() as { access_token: string };

      const profileResp = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      if (!profileResp.ok) {
        throw new Error("Failed to fetch user profile from Google");
      }

      const profile = await profileResp.json() as {
        sub: string;
        name: string;
        email: string;
        picture?: string;
      };

      email = profile.email;
      name = profile.name;
      googleSub = profile.sub;
      avatar = profile.picture || "";

    const db = getDb();
    const unionId = `google:${googleSub}`;

    // 1. Look up user by Google unionId
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.unionId, unionId))
      .limit(1);

    let user = existingUsers[0];

    if (!user) {
      // 2. Look up user by email to link accounts
      const existingByEmail = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      user = existingByEmail[0];

      if (user) {
        // Link google account to existing local user
        await db
          .update(users)
          .set({
            unionId,
            avatar: user.avatar || avatar,
            lastSignInAt: new Date(),
          })
          .where(eq(users.id, user.id));
      } else {
        // Create new user and return the row (Neon HTTP driver has no insertId)
        const inserted = await db
          .insert(users)
          .values({
            unionId,
            email,
            name,
            avatar,
            role: "user",
          })
          .returning();
        user = inserted[0];
      }
    } else {
      // Update last sign in
      await db
        .update(users)
        .set({ lastSignInAt: new Date() })
        .where(eq(users.id, user.id));
    }

    if (!user) {
      throw new Error("Failed to find or create user session");
    }

    // Set session cookie
    const sessionToken = await signSessionToken({
      unionId: user.unionId,
      clientId: "google",
    });

    const cookieOpts = getSessionCookieOptions(c.req.raw.headers);
    setCookie(c, Session.cookieName, sessionToken, {
      ...cookieOpts,
      maxAge: Session.maxAgeMs / 1000,
    });

    return c.redirect("/portal", 302);
  } catch (error) {
    console.error("[Google OAuth] Callback failed", error);
    return c.json({ error: "Google OAuth callback failed" }, 500);
  }
}
