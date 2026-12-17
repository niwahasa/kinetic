// The build step bundles the entire server into dist/boot.js. Import that
// bundle (with an explicit extension) so Vercel's function builder includes
// all server code — it does not follow imports into server/*.ts at runtime.
import app from "../dist/boot.js";

export default app;
