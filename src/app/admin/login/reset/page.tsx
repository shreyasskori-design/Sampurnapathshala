import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/ui";
import { readResetToken } from "@/lib/auth";
import { setPasswordByLink } from "../../actions";
import { LoginFrame } from "../frame";

/** The address holds the private link, so it must not be passed on to other pages. */
export const metadata: Metadata = { referrer: "no-referrer" };

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const token = String((await searchParams).token ?? "");
  return (
    <LoginFrame title="Choose a new password">
      {(await readResetToken(token)) ? (
        <ActionForm action={setPasswordByLink} button="Save password" className="mt-6" hidden={{ token }}>
          <label className="block font-semibold">New password<input name="next" type="password" required minLength={12} autoComplete="new-password" className="field mt-1.5 font-normal" /><span className="mt-1 block text-sm font-normal text-slate">At least 12 characters. A short sentence works well.</span></label>
          <label className="block font-semibold">New password again<input name="again" type="password" required autoComplete="new-password" className="field mt-1.5 font-normal" /></label>
        </ActionForm>
      ) : <p className="mt-6">This link has been used or is too old.</p>}
      <Link href="/admin/login/forgot" className="mt-6 inline-block font-semibold text-blue underline">Ask for a new link</Link>
    </LoginFrame>
  );
}
