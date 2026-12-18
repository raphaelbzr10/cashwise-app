import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

// A connection pool keeps a few open connections to Postgres and reuses them
// across requests. Opening a new connection per request is slow. In dev, hot
// reload re-executes this module, so we cache the pool on globalThis to avoid
// leaking connections.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

function getPool(): Pool {
  if (!globalForDb.pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set.");
    }
    globalForDb.pgPool = new Pool({ connectionString });
  }
  return globalForDb.pgPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}
