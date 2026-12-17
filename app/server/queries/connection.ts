import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { env } from "../lib/env";
import * as schema from "@db/schema";
import * as relations from "@db/relations";

const fullSchema = { ...schema, ...relations };

let instance: ReturnType<typeof drizzle<typeof fullSchema>>;

export function getDb() {
  if (!instance) {
    // Stateless HTTP driver: works on Vercel and locally without a
    // long-lived WebSocket (which some networks block).
    instance = drizzle(neon(env.databaseUrl), { schema: fullSchema });
  }
  return instance;
}
