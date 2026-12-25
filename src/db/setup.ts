import path from "node:path";
import { count, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { hashPassword, passwordProblem } from "../lib/password";
import { articles, courses, demoEvents, demoTestimonials } from "../content/seed";
import { importResearch } from "./import-research";
import { db, t } from "./index";

export async function migrateDatabase() {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
}

/** Fills empty tables only, so running it again never overwrites edits made in the admin panel. */
export async function seedDatabase() {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(7012026)`);
    const empty = async (table: typeof t.countries | typeof t.courses | typeof t.articles | typeof t.events | typeof t.testimonials | typeof t.users) =>
      (await tx.select({ n: count() }).from(table))[0].n === 0;
    if (await empty(t.countries)) await importResearch(tx, path.join(process.cwd(), "src/content/seed"), false);
    if (await empty(t.courses)) await tx.insert(t.courses).values(courses);
    if (await empty(t.articles)) await tx.insert(t.articles).values(articles);
    if (await empty(t.events)) await tx.insert(t.events).values(demoEvents);
    if (await empty(t.testimonials)) await tx.insert(t.testimonials).values(demoTestimonials);
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_INITIAL_PASSWORD;
    if (email && password && (await empty(t.users))) {
      const problem = passwordProblem(password);
      if (problem) throw new Error(`ADMIN_INITIAL_PASSWORD: ${problem}`);
      await tx.insert(t.users).values({ email, name: "Owner", role: "owner", passwordHash: await hashPassword(password) });
    }
  });
}
