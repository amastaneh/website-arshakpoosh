import "server-only";
import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  arshakPool?: Pool;
};

function getPool(): Pool {
  if (!globalForDb.arshakPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }
    const pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 20_000,
    });
    attachDatabasePool(pool);
    globalForDb.arshakPool = pool;
  }
  return globalForDb.arshakPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}
