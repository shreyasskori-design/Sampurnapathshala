/** Pins the storage engine and text rules in every new table, so the result does not depend on the host's defaults. */
import fs from "node:fs";

const suffix = " ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
for (const file of fs.readdirSync("drizzle").filter((f) => f.endsWith(".sql"))) {
  const sql = fs.readFileSync(`drizzle/${file}`, "utf8");
  fs.writeFileSync(`drizzle/${file}`, sql.replace(/^\);$/gm, `)${suffix}`));
}
