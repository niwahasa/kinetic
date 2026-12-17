let cachedApp: { fetch: (req: Request) => Response | Promise<Response> } | null = null;

async function getApp() {
  if (!cachedApp) {
    const { default: app } = await import("./boot");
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
