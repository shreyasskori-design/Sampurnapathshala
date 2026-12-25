import { randomBytes } from "node:crypto";
import { db, pool, t } from "../src/db";
import { hashPassword } from "../src/lib/password";

// Usage: npm run admin:create -- name@example.com "Full Name" [owner|admin|counsellor|editor]
const [emailArg, name = "Administrator", role = "owner"] = process.argv.slice(2);
if (!emailArg?.includes("@") || !(t.roleEnum.enumValues as readonly string[]).includes(role)) {
  console.error('Usage: npm run admin:create -- name@example.com "Full Name" [owner|admin|counsellor|editor]');
  process.exit(1);
}
const email = emailArg.toLowerCase();
const password = randomBytes(15).toString("base64url");
const values = { passwordHash: await hashPassword(password), role: role as "owner", active: true, mustChangePassword: true };
await db.insert(t.users).values({ email, name, ...values }).onConflictDoUpdate({ target: t.users.email, set: values });
console.log(`Account ready: ${email}\nTemporary password (shown once): ${password}`);
await pool.end();
