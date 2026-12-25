import { createHash } from "node:crypto";
import { sql, type AnyColumn } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool, type Pool } from "mysql2/promise";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { sampurnaPool?: Pool };

function newPool() {
  const pool = createPool({
    uri: process.env.DATABASE_URL || "mysql://unset@127.0.0.1:3306/unset",
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: process.env.DATABASE_SSL_STRICT !== "false", ca: process.env.DATABASE_CA_CERT || undefined } : undefined,
    connectionLimit: Number(process.env.DATABASE_POOL_SIZE ?? 8),
    idleTimeout: 30_000,
    connectTimeout: 8_000,
    charset: "utf8mb4_unicode_ci",
    timezone: "Z",
  });
  // The host's server clock and defaults are not ours to assume, so each connection sets its own.
  pool.on("connection", (connection) => {
    connection.query("set session time_zone = '+00:00'");
    connection.query("set session transaction isolation level read committed");
    connection.query("set session sql_mode = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION'");
  });
  return pool;
}

export const pool = globalForDb.sampurnaPool ?? newPool();
globalForDb.sampurnaPool = pool;

/** Part of every cache key, so pages cached from one database are never shown for another. */
export const databaseKey = createHash("sha256").update(process.env.DATABASE_URL ?? "").digest("hex").slice(0, 12);

export const db = drizzle(pool, { schema, mode: "default" });
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** MySQL's own error name, such as ER_DUP_ENTRY, wherever the driver put it. */
export function errorCode(error: unknown): string | undefined {
  const e = error as { code?: string; cause?: unknown } | undefined;
  return e?.code ?? (e?.cause ? errorCode(e.cause) : undefined);
}

/** Runs a transaction, and tries again after a deadlock, or once when two copies of the same form arrive together. */
export async function transaction<R>(run: (tx: Tx) => Promise<R>): Promise<R> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await db.transaction(run);
    } catch (error) {
      const code = errorCode(error);
      const again = code === "ER_LOCK_DEADLOCK" || code === "ER_LOCK_WAIT_TIMEOUT" ? attempt < 4 : code === "ER_DUP_ENTRY" && attempt < 2;
      if (!again) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 40 + Math.random() * 60));
    }
  }
}

/** True when a stored list, such as a university's subjects, contains the value. */
export const listHas = (column: AnyColumn, value: string) => sql`json_contains(${column}, json_quote(${value}))`;
/** Escapes the characters that LIKE treats as wildcards. */
export const like = (value: string) => `%${value.replace(/[\\%_]/g, "\\$&")}%`;
export const utcNow = sql`utc_timestamp(3)`;

export * as t from "./schema";
