import { changePassword } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";

export default async function Account() {
  const me = await requireUser(undefined, true);
  return (
    <Page title="My account" intro={me.email}>
      <Card title="Change password" className="max-w-lg">
        {me.mustChangePassword && <p className="mb-5 rounded-md bg-[#fbf6ea] px-4 py-3">You are using a temporary password. Choose your own to continue.</p>}
        <ActionForm action={changePassword} button="Change password">
          <label className="block font-semibold">Current password<input name="current" type="password" required autoComplete="current-password" className="field mt-1.5 font-normal" /></label>
          <label className="block font-semibold">New password<input name="next" type="password" required minLength={12} autoComplete="new-password" className="field mt-1.5 font-normal" /><span className="mt-1 block text-sm font-normal text-slate">At least 12 characters. A short sentence works well.</span></label>
          <label className="block font-semibold">New password again<input name="again" type="password" required autoComplete="new-password" className="field mt-1.5 font-normal" /></label>
        </ActionForm>
      </Card>
    </Page>
  );
}
