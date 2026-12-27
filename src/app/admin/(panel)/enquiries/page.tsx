import { asc, count, desc, eq, ne } from "drizzle-orm";
import Link from "next/link";
import { Page, Pager, Table } from "@/components/admin/bits";
import { db, t } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { channels, startAdvice, startMonth, type Channel } from "@/lib/pipeline";
import { leadKinds, enquiryStatuses, formatDate, formatDateTime } from "@/lib/site";
import { StartTag } from "./start-tag";
import { leadWhere, type LeadFilters } from "./query";

const SIZE = 25;
export default async function Enquiries({ searchParams }: { searchParams: Promise<LeadFilters & { erased?: string }> }) {
  const me = await requireUser("leads");
  const { erased, ...raw } = await searchParams;
  const f = Object.fromEntries(Object.entries(raw).filter(([k, v]) => typeof v === "string" && v && ["q", "status", "kind", "from", "to", "assigned", "channel", "intake", "due", "page"].includes(k))) as LeadFilters;
  const where = leadWhere(f);
  const [[{ total }], team, starts] = await Promise.all([db.select({ total: count() }).from(t.enquiries).where(where), db.select({ id: t.users.id, name: t.users.name }).from(t.users).where(eq(t.users.active, true)).orderBy(asc(t.users.name)), db.selectDistinct({ intake: t.enquiries.intake }).from(t.enquiries).where(ne(t.enquiries.intake, ""))]);
  const intakes = starts.map((s) => s.intake).sort((a, b) => (startMonth(a) ?? "9999").localeCompare(startMonth(b) ?? "9999"));
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(f.page)) || 1));
  const rows = await db.select({ e: t.enquiries, owner: t.users.name }).from(t.enquiries).leftJoin(t.users, eq(t.users.id, t.enquiries.assignedTo)).where(where).orderBy(...(f.due ? [asc(t.enquiries.followUpOn)] : []), desc(t.enquiries.createdAt)).limit(SIZE).offset((page - 1) * SIZE);
  const query = (extra: object = {}) => new URLSearchParams({ ...f, ...extra } as Record<string, string>).toString();
  return (
    <Page title="Enquiries" intro={`${total} ${total === 1 ? "person" : "people"} in this view`} actions={<><Link href="/admin/enquiries/new" className="btn btn-primary btn-sm">Add a lead</Link><Link href="/admin/enquiries/import" className="btn btn-line btn-sm">Upload a CSV</Link>{can(me.role, "leads.export") && <a href={`/admin/export/enquiries?${query()}`} className="btn btn-line btn-sm">Export this view to CSV</a>}</>}>
      {erased && <p role="status" className="mb-5 rounded-md bg-[#eef6dd] px-4 py-2.5 font-semibold text-leafink">The enquiry has been permanently erased.</p>}
      <form className="mb-6 grid gap-3 rounded-lg bg-ivory p-4 sm:grid-cols-2 xl:grid-cols-4">
        <input name="q" type="search" defaultValue={f.q} aria-label="Search" placeholder="Name, phone, email, reference" className="field" />
        <select name="status" aria-label="Status" defaultValue={f.status ?? ""} className="field"><option value="">Any status</option>{Object.entries(enquiryStatuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="kind" aria-label="Type" defaultValue={f.kind ?? ""} className="field"><option value="">Any type</option>{Object.entries(leadKinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="assigned" aria-label="Counsellor" defaultValue={f.assigned ?? ""} className="field"><option value="">Anyone</option><option value="none">Not assigned</option>{team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
        <select name="channel" aria-label="Source" defaultValue={f.channel ?? ""} className="field"><option value="">Any source</option>{Object.entries(channels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="intake" aria-label="Start month" defaultValue={f.intake ?? ""} className="field"><option value="">Any start month</option>{intakes.map((x) => <option key={x}>{x}</option>)}</select>
        <input name="from" type="date" aria-label="Received from" defaultValue={f.from} className="field" /><input name="to" type="date" aria-label="Received to" defaultValue={f.to} className="field" />
        <div className="flex flex-wrap items-center gap-4"><label className="flex items-center gap-2"><input type="checkbox" name="due" value="1" defaultChecked={!!f.due} className="size-4 accent-blue" />Due now</label>
        <button className="btn btn-primary btn-sm">Filter</button></div>
      </form>
      <Table head={["Name", "Contact", "Interest", "Wants to start", "Status", "Counsellor", "Follow up", "Received"]} empty="No enquiries match.">
        {rows.map(({ e, owner }) => <tr key={e.id} className="hover:bg-ivory">
          <td><Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-blue hover:underline">{e.name}</Link><span className="block text-sm text-slate">{e.reference}</span>{!e.complete && <span className="tag mt-1 bg-gold/25">Form not finished</span>}</td>
          <td><a href={`tel:${e.phone}`} className="whitespace-nowrap hover:underline">{e.phone}</a><span className="block text-sm text-slate">{e.email}</span></td>
          <td>{[e.destination, e.course].filter(Boolean).join(", ") || e.subject || "Not given"}<span className="block text-sm text-slate">{leadKinds[e.kind as keyof typeof leadKinds]}, {channels[e.channel as Channel] ?? e.channel}</span></td>
          <td className="whitespace-nowrap">{e.intake || "Not given"}<StartTag advice={startAdvice(e)} /></td>
          <td>{enquiryStatuses[e.status]}</td><td>{owner ?? "Not assigned"}</td><td className="whitespace-nowrap">{formatDate(e.followUpOn)}</td><td className="whitespace-nowrap">{formatDateTime(e.createdAt)}</td></tr>)}
      </Table>
      <Pager page={page} pages={pages} href={(p) => `/admin/enquiries?${query({ page: p })}`} />
    </Page>
  );
}
