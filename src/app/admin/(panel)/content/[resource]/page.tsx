import { asc, count, eq, like, or } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page, Pager, Table } from "@/components/admin/bits";
import { db, t } from "@/db";
import { resources } from "@/lib/admin/resources";
import { can, requireUser } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/site";

const SIZE = 30;
export default async function List({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ q?: string; page?: string; university?: string; deleted?: string }> }) {
  const me = await requireUser("content");
  const [{ resource: key }, sp] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(resources, key)) notFound();
  const r = resources[key];
  if (r.locked && !can(me.role, "site")) notFound();
  const table = r.table as unknown as typeof t.universities;
  const column = (name: string) => (table as unknown as Record<string, typeof t.universities.name>)[name];
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const where = key === "programmes" && /^\d{1,9}$/.test(sp.university ?? "") ? eq(t.programmes.universityId, Number(sp.university)) : q ? or(...r.search.map((s) => like(column(s), `%${q.replace(/[\\%_]/g, "\\$&")}%`))) : undefined;
  const [{ total }] = await db.select({ total: count() }).from(table).where(where);
  const pages = Math.max(1, Math.ceil(total / SIZE)), page = Math.min(pages, Math.max(1, Math.trunc(Number(sp.page)) || 1));
  const rows = (await db.select().from(table).where(where).orderBy(...(r.fields.some((f) => f.name === "sortOrder") || r.locked ? [asc(column("sortOrder"))] : []), asc(column(r.nameField))).limit(SIZE).offset((page - 1) * SIZE)) as unknown as Record<string, unknown>[];
  const registrations = key === "events" ? Object.fromEntries((await db.select({ id: t.eventRegistrations.eventId, n: count() }).from(t.eventRegistrations).groupBy(t.eventRegistrations.eventId)).map((x) => [x.id, x.n])) : null;
  const show = (name: string, v: unknown) => {
    const f = r.fields.find((x) => x.name === name);
    if (f?.type === "checkbox") return v ? "Yes" : "No";
    if (f?.type === "select") return f.options[String(v)] ?? "";
    if (f?.type === "datetime") return v ? formatDateTime(v as Date) : "Any time";
    if (f?.type === "date") return v ? formatDate(v as string) : "Never";
    return String(v ?? "");
  };
  return (
    <Page title={r.title} intro={r.intro} actions={!r.locked && <Link href={`/admin/content/${key}/new`} className="btn btn-primary btn-sm">Add {r.one}</Link>}>
      {sp.deleted && <p role="status" className="mb-5 rounded-md bg-[#eef6dd] px-4 py-2.5 font-semibold text-leafink">Deleted.</p>}
      <form className="mb-5 flex max-w-lg gap-2"><input name="q" type="search" defaultValue={q} aria-label={`Search ${r.title.toLowerCase()}`} placeholder="Search" className="field" /><button className="btn btn-line btn-sm">Search</button></form>
      <Table head={[...r.columns.map((c) => c[1]), ...(registrations ? ["Registrations"] : [])]} empty={q ? "Nothing matches." : `No ${r.title.toLowerCase()} yet.`}>
        {rows.map((row) => <tr key={String(row.id)} className="hover:bg-ivory">{r.columns.map(([name], i) => <td key={name}>{i === 0 ? <Link href={`/admin/content/${key}/${row.id}`} className="font-semibold text-blue hover:underline">{show(name, row[name])}</Link> : show(name, row[name])}</td>)}{registrations && <td>{registrations[Number(row.id)] ?? 0}{can(me.role, "leads.export") && registrations[Number(row.id)] ? <a className="ml-3 text-blue underline" href={`/admin/export/registrations?event=${row.id}`}>CSV</a> : null}</td>}</tr>)}
      </Table>
      <Pager page={page} pages={pages} href={(p) => `/admin/content/${key}?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`} />
    </Page>
  );
}
