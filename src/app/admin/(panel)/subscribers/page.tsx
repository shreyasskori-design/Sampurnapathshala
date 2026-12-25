import { count, desc } from "drizzle-orm";
import { removeSubscriber } from "@/app/admin/actions";
import { Page, Table } from "@/components/admin/bits";
import { db, t } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/site";

export default async function Subscribers() {
  const me = await requireUser("leads");
  const [rows, totals] = await Promise.all([db.select().from(t.subscribers).orderBy(desc(t.subscribers.createdAt)).limit(300), db.select({ status: t.subscribers.status, n: count() }).from(t.subscribers).groupBy(t.subscribers.status)]);
  const n = Object.fromEntries(totals.map((x) => [x.status, x.n]));
  const manage = can(me.role, "leads.export");
  return (
    <Page title="Newsletter subscribers" intro={`${n.active ?? 0} confirmed, ${n.pending ?? 0} waiting to confirm, ${n.unsubscribed ?? 0} unsubscribed. Send newsletters only to confirmed subscribers.`} actions={manage && <a download href="/admin/export/subscribers" className="btn btn-line btn-sm">Export confirmed to CSV</a>}>
      <Table head={["Name", "Email", "Interest", "Status", "Joined", ...(manage ? ["Erase"] : [])]} empty="Nobody has subscribed yet.">{rows.map((s) => <tr key={s.id}><td className="font-semibold">{s.name}</td><td>{s.email}</td><td>{s.country || "Any"}</td><td className="capitalize">{s.status}</td><td className="whitespace-nowrap">{formatDate(s.createdAt)}</td>{manage && <td><form action={removeSubscriber}><input type="hidden" name="id" value={s.id} /><button className="text-sm font-semibold text-danger underline">Erase<span className="sr-only"> {s.email}</span></button></form></td>}</tr>)}</Table>
    </Page>
  );
}
