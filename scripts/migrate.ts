import { pool } from "../src/db";
import { migrateDatabase } from "../src/db/setup";

await migrateDatabase();
console.log("Database schema is up to date.");
await pool.end();
