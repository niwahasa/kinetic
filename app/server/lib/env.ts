import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  // Validate when a value is actually used, not at module import. Otherwise a
  // single missing production variable makes the whole serverless function
  // crash on boot and Vercel returns a plain "A server error has occurred"
  // page instead of a JSON tRPC error.
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  get appId() { return required("APP_ID"); },
  get appSecret() { return required("APP_SECRET"); },
  isProduction: process.env.NODE_ENV === "production",
  get databaseUrl() { return required("DATABASE_URL"); },
  get ssoAuthUrl() { return required("SSO_AUTH_URL"); },
  get ssoOpenUrl() { return required("SSO_OPEN_URL"); },
  ownerUnionId: process.env.OWNER_UNION_ID ?? "",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
};
