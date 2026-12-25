import { createHash } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { sampurnaPool?: Pool };

function createPool() {
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: process.env.DATABASE_SSL_STRICT !== "false", ca: process.env.DATABASE_CA_CERT || undefined } : undefined,
    max: Number(process.env.DATABASE_POOL_SIZE ?? 5),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 8_000,
  });
}

export const pool = globalForDb.sampurnaPool ?? createPool();
globalForDb.sampurnaPool = pool;

/** Part of every cache key, so pages cached from one database are never shown for another. */
export const databaseKey = createHash("sha256").update(process.env.DATABASE_URL ?? "").digest("hex").slice(0, 12);

export const db = drizzle(pool, { schema });
export * as t from "./schema";
