import { desc, eq, ne } from "drizzle-orm";
import { sendQueuedEmail } from "@/app/admin/actions";
import { Page, Table } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { requireUser } from "@/lib/auth";
import { mailProvider } from "@/lib/email";
import { formatDateTime } from "@/lib/site";

export default async function System() {
  await requireUser("system");
  const [mail, errors, log] = await Promise.all([
    db.select({ id: t.emailOutbox.id, to: t.emailOutbox.recipient, subject: t.emailOutbox.subject, status: t.emailOutbox.status, attempts: t.emailOutbox.attempts, error: t.emailOutbox.lastError, at: t.emailOutbox.createdAt }).from(t.emailOutbox).where(ne(t.emailOutbox.status, "sent")).orderBy(desc(t.emailOutbox.id)).limit(50),
    db.select().from(t.errorLog).orderBy(desc(t.errorLog.id)).limit(30),
    db.select({ l: t.auditLog, by: t.users.name }).from(t.auditLog).leftJoin(t.users, eq(t.users.id, t.auditLog.userId)).orderBy(desc(t.auditLog.id)).limit(60),
  ]);
  return (
    <Page title="Email and logs" intro={mailProvider() ? `Email is sent through ${mailProvider()}.` : "No email provider is connected. Messages are kept until one is."}>
      <div className="space-y-12">
        <section><h2 className="mb-4 text-2xl">Email waiting or failed</h2><Table head={["To", "Subject", "Status", "Tries", "Problem", "Created"]} empty="Everything has been sent.">{mail.map((m) => <tr key={m.id}><td>{m.to}</td><td>{m.subject}</td><td className="capitalize">{m.status}</td><td>{m.attempts}</td><td className="max-w-sm break-words">{m.error}</td><td className="whitespace-nowrap">{formatDateTime(m.at)}</td></tr>)}</Table><ActionForm action={sendQueuedEmail} button="Try sending now" className="mt-4" /></section>
        <section><h2 className="mb-4 text-2xl">Recent errors</h2><Table head={["Where", "What happened", "When"]} empty="No errors recorded.">{errors.map((e) => <tr key={e.id}><td>{e.scope}</td><td className="break-words">{e.message}</td><td className="whitespace-nowrap">{formatDateTime(e.createdAt)}</td></tr>)}</Table></section>
        <section><h2 className="mb-4 text-2xl">Activity</h2><Table head={["Who", "Action", "Item", "When"]} empty="Nothing yet.">{log.map(({ l, by }) => <tr key={l.id}><td>{by ?? "Unknown"}</td><td>{l.action}</td><td className="break-words">{l.target}</td><td className="whitespace-nowrap">{formatDateTime(l.createdAt)}</td></tr>)}</Table></section>
      </div>
    </Page>
  );
}
