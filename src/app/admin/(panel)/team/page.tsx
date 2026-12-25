import { asc } from "drizzle-orm";
import { resetPassword, saveUser } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/site";

const roles = { owner: "Owner: everything, including accounts", admin: "Admin: everything except accounts", counsellor: "Counsellor: enquiries and consultations, no export or erase", editor: "Editor: website content only, no student data" };
export default async function Team() {
  const me = await requireUser("users");
  const users = await db.select({ id: t.users.id, name: t.users.name, email: t.users.email, role: t.users.role, active: t.users.active, last: t.users.lastLoginAt }).from(t.users).orderBy(asc(t.users.name));
  const options = Object.entries(roles).map(([k, v]) => <option key={k} value={k}>{v}</option>);
  return (
    <Page title="Team" intro="Give each person their own account and the smallest role that does the job.">
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <ul className="space-y-4">{users.map((u) => <li key={u.id}><Card><p className="text-lg font-semibold">{u.name}{!u.active && <span className="tag ml-2">Blocked</span>}</p><p className="text-slate">{u.email}. {u.last ? `Last signed in ${formatDateTime(u.last)}` : "Has not signed in yet"}</p>{u.id === me.id ? <p className="mt-3 capitalize">{u.role} (you)</p> : <div className="mt-4 flex flex-wrap items-end gap-6"><ActionForm key={`${u.role}${u.active}`} action={saveUser} button="Save" hidden={{ id: u.id }}><select name="role" aria-label={`Role for ${u.name}`} defaultValue={u.role} className="field">{options}</select><label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={u.active} className="size-5 accent-blue" />Can sign in</label></ActionForm><ActionForm action={resetPassword} button="Reset password" tone="btn-line" hidden={{ id: u.id }} /></div>}</Card></li>)}</ul>
        <Card title="Add a person" className="h-fit"><ActionForm action={saveUser} button="Create account"><label className="block font-semibold">Name<input name="name" required className="field mt-1.5 font-normal" /></label><label className="block font-semibold">Email<input name="email" type="email" required className="field mt-1.5 font-normal" /></label><label className="block font-semibold">Role<select name="role" defaultValue="counsellor" className="field mt-1.5 font-normal">{options}</select></label></ActionForm></Card>
      </div>
    </Page>
  );
}
