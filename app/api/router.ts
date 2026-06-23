import { authRouter } from "./auth-router";
import { publicRouter } from "./public-router";
import { clientRouter } from "./client-router";
import { adminRouter } from "./admin-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  public: publicRouter,
  clientPortal: clientRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
