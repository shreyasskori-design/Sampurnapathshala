import path from "node:path";
import { count, eq, like, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/mysql2/migrator";
import type { MySqlTable } from "drizzle-orm/mysql-core";
import type { RowDataPacket } from "mysql2";
import { hashPassword, passwordProblem, verifyPassword } from "../lib/password";
import { articles, courses, services } from "../content/seed";
import { feeTerms, legalPages, refundTerms } from "../content/seed/legal";
import { syncBlog } from "./blog";
import { importResearch } from "./import-research";
import { syncProgrammes } from "./programmes";
import { db, pool, t, type Tx } from "./index";

const oldTuitionNotes = [
  { old: "A deposit of €8,000 and an application fee of €180 apply.", new: "A deposit of €8,000 applies." },
  { old: "A €60 application fee and €212 deposit apply.", new: "A €212 deposit applies." },
];
const oldBudgetLine = { old: "- Application fees and test fees", new: "- Test fees" };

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

/** Change this when src/content/seed gains countries, universities or scholarships, so live sites load the new rows once. */
const RESEARCH_VERSION = "2026-12-26";

/**
 * Lets the owner back in after a forgotten password: ADMIN_RESET_PASSWORD, set in the host's panel, becomes a temporary password for ADMIN_EMAIL.
 * Each value works once, so leaving it there cannot undo the password chosen next.
 */
async function resetOwnerPassword(tx: Tx) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_RESET_PASSWORD;
  if (!email || !password) return;
  const problem = passwordProblem(password);
  if (problem) throw new Error(`ADMIN_RESET_PASSWORD: ${problem}`);
  const [used] = await tx.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "owner-reset"));
  const usedHash = (used?.value as { hash?: string } | undefined)?.hash;
  if (usedHash && (await verifyPassword(password, usedHash))) return;
  const [user] = await tx.select({ id: t.users.id }).from(t.users).where(eq(t.users.email, email));
  if (!user) throw new Error("ADMIN_RESET_PASSWORD: ADMIN_EMAIL has no account");
  const hash = await hashPassword(password);
  await tx.update(t.users).set({ passwordHash: hash, active: true, mustChangePassword: true }).where(eq(t.users.id, user.id));
  await tx.delete(t.sessions).where(eq(t.sessions.userId, user.id));
  await tx.insert(t.auditLog).values({ userId: user.id, action: "Password reset from the hosting panel", target: email });
  const row = { key: "owner-reset", value: { hash }, updatedAt: new Date() };
  await tx.insert(t.settings).values(row).onDuplicateKeyUpdate({ set: row });
}

/** Text about universities' own application charges, taken off the site at Shreyas's request on 28 December 2026. Only the exact old text changes. */
async function removeOldText(tx: Tx) {
  for (const s of oldTuitionNotes) await tx.update(t.universities).set({ tuitionNote: sql`replace(${t.universities.tuitionNote}, ${s.old}, ${s.new})` }).where(like(t.universities.tuitionNote, `%${s.old}%`));
  await tx.update(t.articles).set({ body: sql`replace(${t.articles.body}, ${oldBudgetLine.old}, ${oldBudgetLine.new})` }).where(like(t.articles.body, `%${oldBudgetLine.old}%`));
}

/** Fills empty tables, then adds new research and blog posts, so running it again never overwrites edits made in the admin panel. */
export const seedDatabase = () => locked(async () => {
  await db.transaction(async (tx) => {
    const empty = async (table: MySqlTable) =>
      (await tx.select({ n: count() }).from(table))[0].n === 0;
    // Adds missing rows only. Remembering the version keeps rows deleted in the admin panel deleted.
    const [loaded] = await tx.select({ value: t.settings.value }).from(t.settings).where(eq(t.settings.key, "research"));
    if ((loaded?.value as { version?: string } | undefined)?.version !== RESEARCH_VERSION) {
      await importResearch(tx, path.join(process.cwd(), "src/content/seed"), false);
      const row = { key: "research", value: { version: RESEARCH_VERSION }, updatedAt: new Date() };
      await tx.insert(t.settings).values(row).onDuplicateKeyUpdate({ set: row });
    }
    if (await empty(t.courses)) await tx.insert(t.courses).values(courses);
    if (await empty(t.articles)) await tx.insert(t.articles).values(articles);
    if (await empty(t.services)) await tx.insert(t.services).values(services.map((s, i) => ({ ...s, sortOrder: (i + 1) * 10 })));
    if (await empty(t.legalPages)) await tx.insert(t.legalPages).values(legalPages.map((p, i) => ({ ...p, body: p.body.trim(), sortOrder: (i + 1) * 10 })));
    // Only the exact old sentence changes, so legal text edited in the admin panel stays as it is.
    for (const s of [feeTerms, refundTerms]) await tx.update(t.legalPages).set({ body: sql`replace(${t.legalPages.body}, ${s.old}, ${s.new})` }).where(like(t.legalPages.body, `%${s.old}%`));
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_INITIAL_PASSWORD;
    if (email && password && (await empty(t.users))) {
      const problem = passwordProblem(password);
      if (problem) throw new Error(`ADMIN_INITIAL_PASSWORD: ${problem}`);
      await tx.insert(t.users).values({ email, name: "Owner", role: "owner", passwordHash: await hashPassword(password) });
    }
  });
  // Separate, so that a mistake in a post cannot undo the content above.
  await db.transaction((tx) => syncBlog(tx));
  await db.transaction((tx) => syncProgrammes(tx));
  await db.transaction((tx) => removeOldText(tx));
  await db.transaction(resetOwnerPassword);
});
