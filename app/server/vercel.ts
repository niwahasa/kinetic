import { handle } from "hono/vercel";

let cachedHandler: ReturnType<typeof handle> | null = null;

async function getHandler() {
  if (!cachedHandler) {
    const { default: app } = await import("./boot");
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
