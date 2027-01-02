import { and, count, desc, eq, gte, inArray, like, lte, ne, notInArray, notLike, sql, sum } from "drizzle-orm";
import Link from "next/link";
import { Card, Page, Table } from "@/components/admin/bits";
import { Bars } from "@/components/admin/ui";
import { db, t } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { alertsOn } from "@/lib/push";
import { closedStatuses } from "@/lib/pipeline";
import { mailProvider } from "@/lib/email";
import { leadKinds, enquiryStatuses, formatDate, formatDateTime, indianDay } from "@/lib/site";

const enquiryDay = sql<string>`date_format(date_add(${t.enquiries.createdAt}, interval 330 minute), '%Y-%m-%d')`;
const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const [me, { denied }] = await Promise.all([requireUser(), searchParams]);
  const leads = can(me.role, "leads");
  const since = indianDay(29);
  const [views, pages, perDay, byStatus, byDestination, latest, due, next, queue, clicks, alerts] = await Promise.all([
    db.select({ day: t.pageViews.day, n: sum(t.pageViews.views).mapWith(Number) }).from(t.pageViews).where(and(gte(t.pageViews.day, since), notLike(t.pageViews.path, "/click/%"))).groupBy(t.pageViews.day),
    db.select({ path: t.pageViews.path, n: sum(t.pageViews.views).mapWith(Number) }).from(t.pageViews).where(and(gte(t.pageViews.day, since), notLike(t.pageViews.path, "/click/%"))).groupBy(t.pageViews.path).orderBy(desc(sum(t.pageViews.views))).limit(8),
    db.select({ day: enquiryDay, n: count() }).from(t.enquiries).where(gte(t.enquiries.createdAt, new Date(`${since}T00:00:00+05:30`))).groupBy(enquiryDay),
    db.select({ status: t.enquiries.status, n: count() }).from(t.enquiries).groupBy(t.enquiries.status),
    db.select({ name: t.enquiries.destination, n: count() }).from(t.enquiries).where(ne(t.enquiries.destination, "")).groupBy(t.enquiries.destination).orderBy(desc(count())).limit(6),
    db.select().from(t.enquiries).orderBy(desc(t.enquiries.createdAt)).limit(6),
    db.select({ id: t.enquiries.id, name: t.enquiries.name, on: t.enquiries.followUpOn }).from(t.enquiries).where(and(lte(t.enquiries.followUpOn, indianDay()), notInArray(t.enquiries.status, closedStatuses))).orderBy(t.enquiries.followUpOn).limit(8),
    db.select({ id: t.appointments.id, at: t.appointments.startsAt, name: t.enquiries.name, enquiryId: t.enquiries.id, mode: t.appointments.mode }).from(t.appointments).innerJoin(t.enquiries, eq(t.enquiries.id, t.appointments.enquiryId)).where(and(eq(t.appointments.status, "scheduled"), gte(t.appointments.startsAt, new Date()))).orderBy(t.appointments.startsAt).limit(6),
    db.select({ n: count() }).from(t.emailOutbox).where(inArray(t.emailOutbox.status, ["queued", "failed"])),
    db.select({ path: t.pageViews.path, n: sum(t.pageViews.views).mapWith(Number) }).from(t.pageViews).where(and(gte(t.pageViews.day, since), like(t.pageViews.path, "/click/%"))).groupBy(t.pageViews.path),
    leads ? alertsOn(me.id) : true,
  ]);
  const statuses = Object.fromEntries(byStatus.map((s) => [s.status, s.n]));
  const series = (rows: { day: string; n: number }[]) => {
    const found = new Map(rows.map((r) => [r.day, r.n]));
    return Array.from({ length: 30 }, (_, i) => indianDay(29 - i)).map((d) => ({ label: dayLabel(d), value: found.get(d) ?? 0 }));
  };
  return (
    <Page title={`Namaste, ${me.name.split(" ")[0]}`}>
      <div className="space-y-6">
        {denied && <p role="alert" className="rounded-md bg-[#fbeceb] px-4 py-3 font-semibold text-danger">Your role does not include that page.</p>}
        {can(me.role, "system") && !mailProvider() && <p className="rounded-md bg-[#fbf6ea] px-4 py-3"><strong className="font-semibold">Email is not connected.</strong> Every enquiry is saved here, but {queue[0].n} messages are waiting to be sent. See the deployment guide.</p>}
        {leads && !alerts && <p className="rounded-md bg-sky px-4 py-3 lg:hidden"><strong className="font-semibold">Hear about new enquiries at once.</strong> <Link href="/admin/phone" className="font-semibold text-blue underline">Set up alerts on this phone</Link></p>}
        {leads && <>
          <ul className="grid gap-px overflow-hidden rounded-lg border bg-line sm:grid-cols-2 xl:grid-cols-4">{Object.entries(enquiryStatuses).map(([k, v]) => <li key={k} className="bg-white"><Link href={`/admin/enquiries?status=${k}`} className="flex items-baseline justify-between gap-3 px-4 py-3.5 hover:bg-sky"><span className="text-[.97rem]">{v}</span><strong className="text-xl font-semibold">{statuses[k] ?? 0}</strong></Link></li>)}</ul>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Follow up today">{due.length ? <ul>{due.map((d) => <li key={d.id} className="border-b last:border-0"><Link href={`/admin/enquiries/${d.id}`} className="flex justify-between py-2.5 hover:text-blue"><span className="font-semibold">{d.name}</span><span className={d.on! < indianDay() ? "font-semibold text-danger" : "text-slate"}>{d.on! < indianDay() ? `Late, ${formatDate(d.on)}` : "Today"}</span></Link></li>)}<li className="pt-3"><Link href="/admin/enquiries?due=1" className="font-semibold text-blue underline">See everyone who is due</Link></li></ul> : <p className="text-slate">Nothing is due.</p>}</Card>
            <Card title="Next consultations">{next.length ? <ul>{next.map((d) => <li key={d.id} className="border-b last:border-0"><Link href={`/admin/enquiries/${d.enquiryId}`} className="flex flex-wrap justify-between gap-x-4 py-2.5 hover:text-blue"><span className="font-semibold">{d.name}</span><span className="text-slate">{formatDateTime(d.at)}, {d.mode}</span></Link></li>)}</ul> : <p className="text-slate">None are scheduled.</p>}</Card>
          </div>
          <Table head={["Latest enquiries", "Type", "Destination", "Status", "Received"]} empty="Enquiries from the website will appear here.">{latest.map((e) => <tr key={e.id}><td><Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-blue hover:underline">{e.name}</Link></td><td>{leadKinds[e.kind as keyof typeof leadKinds]}</td><td>{e.destination || "Not given"}</td><td>{enquiryStatuses[e.status]}</td><td className="whitespace-nowrap">{formatDateTime(e.createdAt)}</td></tr>)}</Table>
        </>}
        <div className="grid gap-6 xl:grid-cols-2">
          {leads && <Card title="Enquiries, last 30 days"><Bars data={series(perDay)} unit="enquiries" /></Card>}
          <Card title="Page views, last 30 days"><Bars data={series(views)} unit="views" /></Card>
          <Card title="Contact clicks, last 30 days"><dl>{(["whatsapp", "call", "email"] as const).map((k) => <div key={k} className="flex justify-between gap-4 border-b py-2 last:border-0"><dt>{{ whatsapp: "WhatsApp", call: "Call", email: "Email" }[k]}</dt><dd className="tabular-nums">{clicks.find((c) => c.path === `/click/${k}`)?.n ?? 0}</dd></div>)}</dl></Card>
          <Card title="Most read pages">{pages.length ? <ol>{pages.map((p) => <li key={p.path} className="flex justify-between gap-4 border-b py-2 last:border-0"><span className="truncate">{p.path}</span><span className="tabular-nums">{p.n}</span></li>)}</ol> : <p className="text-slate">No visits have been counted yet.</p>}</Card>
          {leads && <Card title="Destinations students ask about">{byDestination.length ? <ol>{byDestination.map((d) => <li key={d.name} className="flex justify-between gap-4 border-b py-2 last:border-0"><span>{d.name}</span><span className="tabular-nums">{d.n}</span></li>)}</ol> : <p className="text-slate">No destinations have been chosen yet.</p>}</Card>}
        </div>
      </div>
    </Page>
  );
}
