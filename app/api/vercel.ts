import { handle } from "hono/vercel";
import app from "../server/boot";

export const Link = handle(app);
export default handle(app);
