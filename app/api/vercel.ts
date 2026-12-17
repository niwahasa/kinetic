import { handle } from "hono/vercel";

let cachedHandler: ReturnType<typeof handle> | null = null;

async function getHandler() {
  if (!cachedHandler) {
    // Lazy import: if the server module throws on startup, we can return a
    // readable JSON error instead of Vercel's opaque FUNCTION_INVOCATION_FAILED.
    const { default: app } = await import("../server/boot");
    cachedHandler = handle(app);
  }
  return cachedHandler;
}

const handler = async (req: Request): Promise<Response> => {
  try {
    const honoHandler = await getHandler();
    return await honoHandler(req);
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
