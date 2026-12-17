import { createVercelHandler } from "./lib/vercel-handler";

const handler = createVercelHandler(async () => {
  const { default: app } = await import("./boot");
  return app;
});

export const GET = handler;
export const POST = handler;
export const Link = handler;
export default handler;
