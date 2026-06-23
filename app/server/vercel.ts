import { handle } from "hono/vercel";
import app from "./boot";

export const Link = handle(app);
export default handle(app);
