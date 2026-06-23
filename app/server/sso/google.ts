import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import { env } from "../lib/env";
import { getDb } from "../queries/connection";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";
import { signSessionToken } from "./session";
import { getSessionCookieOptions } from "../lib/cookies";
import { Session } from "@contracts/constants";

/**
 * Initiates the Google OAuth login flow.
 * If GOOGLE_CLIENT_ID is not configured, redirects to a developer mock login.
 */
export async function handleGoogleRedirect(c: Context) {
  const redirectUri = `${new URL(c.req.url).origin}/api/auth/google/callback`;

  if (!env.googleClientId || !env.googleClientSecret) {
    return c.redirect("/api/auth/google/mock-consent");
  }

  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    new URLSearchParams({
      client_id: env.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state: "google",
    }).toString();

  return c.redirect(googleAuthUrl);
}

/**
 * Renders a mock Google account consent page for local testing when credentials are omitted.
 */
export function handleGoogleMockConsent(c: Context) {
  const callbackUri = `${new URL(c.req.url).origin}/api/auth/google/callback`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sign in with Google - Kinetic Dev Mode</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
      <style>
        body {
          font-family: 'Outfit', sans-serif;
          background-color: #0a0a0a;
          color: #fffdf5;
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
      </style>
    </head>
    <body class="min-h-screen flex items-center justify-center p-4">
      <div class="glass-card max-w-md w-full rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div class="absolute -top-24 -left-24 w-48 h-48 bg-[#f8a13a] rounded-full blur-[100px] opacity-20"></div>
        <div class="absolute -bottom-24 -right-24 w-48 h-48 bg-[#ff6b6b] rounded-full blur-[100px] opacity-20"></div>

        <div class="relative z-10">
          <div class="flex items-center justify-center mb-6">
            <svg class="w-10 h-10" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
          </div>

          <h2 class="text-2xl font-bold text-center text-[#fffdf5] mb-2">Google Accounts</h2>
          <p class="text-sm text-center text-[#d6cbab]/70 mb-8">
            Select a demo account to simulate Google login in development.
          </p>

          <div class="space-y-3 mb-6">
            <button onclick="selectAccount('Alex Rivera', 'alex.rivera@gmail.com')" class="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 border border-white/5 transition-all text-left group">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-[#f8a13a] to-[#ff6b6b] flex items-center justify-center font-bold text-[#0a0a0a]">AR</div>
              <div>
                <div class="font-semibold group-hover:text-[#f8a13a] transition-colors">Alex Rivera</div>
                <div class="text-xs text-[#d6cbab]/60">alex.rivera@gmail.com</div>
              </div>
            </button>

            <button onclick="selectAccount('Sarah Chen', 'sarah.chen@gmail.com')" class="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 border border-white/5 transition-all text-left group">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-[#4285f4] to-[#34a853] flex items-center justify-center font-bold text-[#0a0a0a]">SC</div>
              <div>
                <div class="font-semibold group-hover:text-[#f8a13a] transition-colors">Sarah Chen</div>
                <div class="text-xs text-[#d6cbab]/60">sarah.chen@gmail.com</div>
              </div>
            </button>
          </div>

          <div class="relative my-6 flex items-center">
            <div class="flex-grow border-t border-white/10"></div>
            <span class="flex-shrink mx-4 text-xs text-[#d6cbab]/40 uppercase tracking-widest">Or Use Custom</span>
            <div class="flex-grow border-t border-white/10"></div>
          </div>

          <form id="customForm" class="space-y-4" onsubmit="submitCustom(event)">
            <div>
              <label class="block text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider mb-2">Name</label>
              <input type="text" id="customName" required placeholder="John Doe" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#fffdf5] focus:outline-none focus:border-[#f8a13a] transition-all">
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#d6cbab]/70 uppercase tracking-wider mb-2">Email Address</label>
              <input type="email" id="customEmail" required placeholder="john.doe@example.com" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#fffdf5] focus:outline-none focus:border-[#f8a13a] transition-all">
            </div>
            <button type="submit" class="w-full bg-[#f8a13a] hover:bg-[#f8a13a]/90 text-[#0a0a0a] font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-[#f8a13a]/20">
              Continue as Custom User
            </button>
          </form>

          <p class="text-[10px] text-center text-[#d6cbab]/40 mt-8">
            Note: This screen renders because GOOGLE_CLIENT_ID is not configured in your .env file.
          </p>
        </div>
      </div>

      <script>
        function selectAccount(name, email) {
          const payload = { name, email, isMock: true };
          const state = btoa(JSON.stringify(payload));
          window.location.href = "${callbackUri}?code=mock_code&state=" + state;
        }

        function submitCustom(e) {
          e.preventDefault();
          const name = document.getElementById('customName').value;
          const email = document.getElementById('customEmail').value;
          selectAccount(name, email);
        }
      </script>
    </body>
    </html>
  `;
  return c.html(html);
}

/**
 * Handles Google's OAuth 2.0 callback redirect.
 * Supports both production Google code validation and development mock payload extraction.
 */
export async function handleGoogleCallback(c: Context) {
  const code = c.req.query("code");
  const state = c.req.query("state");

  if (!code) {
    return c.json({ error: "Authorization code missing" }, 400);
  }

  try {
    let email = "";
    let name = "";
    let avatar = "";
    let googleSub = "";

    if (code === "mock_code" && state) {
      const rawData = atob(state);
      const parsed = JSON.parse(rawData);
      email = parsed.email;
      name = parsed.name;
      googleSub = `mock_${email}`;
      avatar = `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80`;
    } else {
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
    }

    const db = getDb();
    const unionId = `google:${googleSub}`;

    // 1. Look up user by Google unionId
    let existingUsers = await db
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
        // Create new user
        await db.insert(users).values({
          unionId,
          email,
          name,
          avatar,
          role: "user",
        });

        const newUsers = await db
          .select()
          .from(users)
          .where(eq(users.unionId, unionId))
          .limit(1);
        user = newUsers[0];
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
