let cachedApp: { fetch: (req: Request) => Response | Promise<Response> } | null = null;

async function getApp() {
  if (!cachedApp) {
    // Lazy import so a startup crash becomes a readable JSON error instead of
    // Vercel's opaque FUNCTION_INVOCATION_FAILED page.
    const { default: app } = await import("../server/boot");
    cachedApp = app;
  }
  return cachedApp;
}

const handler = async (req: Request): Promise<Response> => {
  try {
    const app = await getApp();
    return await app.fetch(req);
  } catch (error) {
    const e = error as Error;
    return Response.json(
      { error: e.message, stack: e.stack?.slice(0, 1000) },
      { status: 500 },
    );
  }
};

export const Link = handler;
export default handler;
