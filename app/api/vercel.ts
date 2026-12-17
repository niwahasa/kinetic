import { createVercelHandler } from "../server/lib/vercel-handler";

const handler = createVercelHandler(async () => {
  const { default: app } = await import("../server/boot");
  return app;
});

export const GET = handler;
export const POST = handler;
export const Link = handler;
export default handler;
