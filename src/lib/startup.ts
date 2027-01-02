import { migrateDatabase, seedDatabase } from "@/db/setup";
import { queueAutomaticEmail } from "./automation";
import { processOutbox } from "./email";
import { announceChanges } from "./indexnow";
import { sendDueAlerts } from "./push";
import { SITE_URL } from "./site";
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
  setInterval(() => { queueAutomaticEmail().then(() => processOutbox()).catch((error) => logError("outbox", error)); }, 5 * 60_000).unref();
  setInterval(() => { sendDueAlerts().catch((error) => logError("push", error)); }, 5 * 60_000).unref();
  // Waits until the new version answers visitors, then repeats twice a day for changes made in the dashboard.
  if (process.env.NODE_ENV === "production" && SITE_URL === "https://sampurnapathshala.com") {
    const announce = () => { announceChanges().catch((error) => logError("indexnow", error)); };
    setTimeout(announce, 3 * 60_000).unref();
    setInterval(announce, 12 * 3_600_000).unref();
  }
}
