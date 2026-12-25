import path from "node:path";
import { db, pool } from "../src/db";
import { importResearch } from "../src/db/import-research";

// Usage: npm run research:import -- [folder] [--overwrite]
const args = process.argv.slice(2);
const folder = args.find((a) => !a.startsWith("--")) ?? "src/content/seed";
const result = await db.transaction((tx) => importResearch(tx, path.resolve(folder), args.includes("--overwrite")));
console.log(result);
await pool.end();
