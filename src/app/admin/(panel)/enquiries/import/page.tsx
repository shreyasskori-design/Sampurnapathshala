import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { importLeads } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { requireUser } from "@/lib/auth";
import { channels } from "@/lib/pipeline";

const label = "block font-semibold", field = "field mt-1.5 font-normal", note = "mt-1 block text-sm font-normal text-slate";
export default async function ImportLeads() {
  const me = await requireUser("leads");
  const team = await db.select({ id: t.users.id, name: t.users.name }).from(t.users).where(eq(t.users.active, true)).orderBy(asc(t.users.name));
  return (
    <Page title="Upload leads" intro="Add many students at once from a CSV file, such as the lead export from Meta.">
      <Card className="max-w-3xl"><ActionForm action={importLeads} button="Upload these leads">
        <label className={label}>CSV file<input name="file" type="file" required accept=".csv,.tsv,.txt,text/csv" className={field} /><span className={note}>The first row needs a name column and a phone or WhatsApp column. Email, city, country, course and start month are read when they are there.</span></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Where these leads came from<select name="channel" defaultValue="meta_ads" className={field}>{Object.entries(channels).filter(([k]) => k !== "direct").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className={label}>Counsellor<select name="assignedTo" defaultValue={me.id} className={field}>{team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        </div>
        <label className="flex items-start gap-3"><input type="checkbox" name="tell" defaultChecked className="mt-1 size-5 accent-blue" /><span>Email the counsellor about the new leads.</span></label>
        <label className="flex items-start gap-3"><input type="checkbox" name="consent" required className="mt-1 size-5 accent-blue" /><span>These people asked us to contact them about studying abroad. This is not a bought list.</span></label>
      </ActionForm></Card>
      <p className="mt-6 max-w-3xl text-slate">A phone number that is already saved is skipped, so uploading the same file twice adds nobody twice.</p>
      <Link href="/admin/enquiries" className="link mt-6 inline-block font-semibold text-blue">Back to enquiries</Link>
    </Page>
  );
}
