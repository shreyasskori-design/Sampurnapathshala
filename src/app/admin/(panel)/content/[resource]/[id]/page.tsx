import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteRecord, saveRecord } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm, RecordForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { formOptions } from "@/lib/admin/options";
import { toIstInput } from "@/lib/admin/parse";
import { resources } from "@/lib/admin/resources";
import { can, requireUser } from "@/lib/auth";

export default async function Edit({ params, searchParams }: { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ saved?: string; university?: string }> }) {
  const me = await requireUser("content");
  const [{ resource: key, id }, sp] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(resources, key) || !(id === "new" || /^\d{1,9}$/.test(id))) notFound();
  const r = resources[key];
  if (r.locked && (id === "new" || !can(me.role, "site"))) notFound();
  const table = r.table as unknown as typeof t.courses;
  let values: Record<string, unknown> = { relationship: "guidance", published: false, author: "Sampurna Pathshala", mode: "online", sortOrder: key === "countries" ? 200 : 100, universityId: Number(sp.university) || undefined };
  if (id !== "new") {
    const [row] = await db.select().from(table).where(eq(table.id, Number(id)));
    if (!row) notFound();
    values = { ...row };
    for (const f of r.fields) if (f.type === "datetime") values[f.name] = toIstInput(values[f.name] as Date | null);
  }
  const name = String(values[r.nameField] ?? "");
  const address = key === "legal" ? `/legal/${values.slug}` : key === "services" ? `/services#${values.slug}` : r.publicPath && `${r.publicPath}/${values.slug}`;
  const live = (values.published || key === "legal") && address;
  return (
    <Page title={id === "new" ? `Add ${r.one}` : name} actions={<>{live && <Link href={address as string} target="_blank" className="btn btn-line btn-sm">View on website</Link>}{key === "universities" && id !== "new" && <><Link href={`/admin/content/programmes?university=${id}`} className="btn btn-line btn-sm">Its programmes</Link><Link href={`/admin/content/programmes/new?university=${id}`} className="btn btn-line btn-sm">Add a programme</Link></>}</>}>
      {sp.saved && <p role="status" className="mb-6 rounded-md bg-[#eef6dd] px-4 py-2.5 font-semibold text-leafink">Saved.</p>}
      <RecordForm action={saveRecord} fields={r.fields} values={values} options={await formOptions()} hidden={{ resource: key, ...(id !== "new" && { id }) }} />
      {id !== "new" && !r.locked && <Card title={`Delete this ${r.one}`} className="mt-12"><p className="mb-4 text-slate">This cannot be undone.{r.fields.some((f) => f.name === "published") ? " To hide it for now, untick “Show on the website” and save." : ""}</p><ActionForm action={deleteRecord} button="Delete permanently" tone="border-[1.5px] border-danger text-danger" hidden={{ resource: key, id, label: name }}><label className="flex items-center gap-3"><input type="checkbox" required className="size-5 accent-blue" />I want to delete “{name}”</label></ActionForm></Card>}
      <Link href={`/admin/content/${key}`} className="link mt-8 inline-block font-semibold text-blue">Back to {r.title.toLowerCase()}</Link>
    </Page>
  );
}
