import dns from "node:dns";
import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "@/app/db/schema";

dns.setDefaultResultOrder("ipv4first");
neonConfig.webSocketConstructor = ws;

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: connectionString ?? "postgresql://user:pass@localhost:5432/db",
});

export const db = drizzle({ client: pool, schema });
