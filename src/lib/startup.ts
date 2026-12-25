import { migrateDatabase, seedDatabase } from "@/db/setup";
import { processOutbox } from "./email";
import { logError } from "./security";

export async function startServerTasks() {
  if (process.env.AUTO_MIGRATE === "true") {
    try {
      await migrateDatabase();
      await seedDatabase();
    } catch (error) {
      await logError("startup", error);
    }
  }
  // Retries queued email for as long as the server lives. The cron route covers hosts that sleep.
  setInterval(() => { processOutbox().catch((error) => logError("outbox", error)); }, 5 * 60_000).unref();
}
