import { pool } from "../src/db";
import { seedDatabase } from "../src/db/setup";

await seedDatabase();
console.log("Starting content is in place. Tables that already had rows were left alone.");
await pool.end();
