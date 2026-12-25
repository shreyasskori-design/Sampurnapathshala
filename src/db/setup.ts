import path from "node:path";
import { count } from "drizzle-orm";
import { migrate } from "drizzle-orm/mysql2/migrator";
import type { MySqlTable } from "drizzle-orm/mysql-core";
import type { RowDataPacket } from "mysql2";
import { hashPassword, passwordProblem } from "../lib/password";
import { articles, courses, services } from "../content/seed";
import { legalPages } from "../content/seed/legal";
import { importResearch } from "./import-research";
import { db, pool, t } from "./index";

/** One server at a time may change the schema or load starting content, even if the host starts two. */
async function locked(run: () => Promise<void>) {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query<RowDataPacket[]>("select get_lock('sampurna_setup', 60) as ok");
    if (rows[0].ok !== 1) throw new Error("Another server is still preparing the database");
    await run();
  } finally {
    await connection.query("select release_lock('sampurna_setup')").catch(() => {});
    connection.release();
  }
}

export const migrateDatabase = () => locked(() => migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") }));

/** Fills empty tables only, so running it again never overwrites edits made in the admin panel. */
export const seedDatabase = () => locked(async () => {
  await db.transaction(async (tx) => {
    const empty = async (table: MySqlTable) =>
      (await tx.select({ n: count() }).from(table))[0].n === 0;
    if (await empty(t.countries)) await importResearch(tx, path.join(process.cwd(), "src/content/seed"), false);
    if (await empty(t.courses)) await tx.insert(t.courses).values(courses);
    if (await empty(t.articles)) await tx.insert(t.articles).values(articles);
    if (await empty(t.services)) await tx.insert(t.services).values(services.map((s, i) => ({ ...s, sortOrder: (i + 1) * 10 })));
    if (await empty(t.legalPages)) await tx.insert(t.legalPages).values(legalPages.map((p, i) => ({ ...p, body: p.body.trim(), sortOrder: (i + 1) * 10 })));
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_INITIAL_PASSWORD;
    if (email && password && (await empty(t.users))) {
      const problem = passwordProblem(password);
      if (problem) throw new Error(`ADMIN_INITIAL_PASSWORD: ${problem}`);
      await tx.insert(t.users).values({ email, name: "Owner", role: "owner", passwordHash: await hashPassword(password) });
    }
  });
});
