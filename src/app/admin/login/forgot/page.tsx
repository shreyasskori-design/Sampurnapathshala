import Link from "next/link";
import { ActionForm } from "@/components/admin/ui";
import { mailProvider } from "@/lib/email";
import { requestReset } from "../../actions";
import { LoginFrame } from "../frame";

export default function Forgot() {
  return (
    <LoginFrame title="Reset your password">
      {mailProvider() ? (
        <ActionForm action={requestReset} button="Email me a link" className="mt-6">
          <label className="block font-semibold">Email<input name="email" type="email" required autoComplete="username" className="field mt-1.5 font-normal" /></label>
        </ActionForm>
      ) : (
        <div className="mt-6 space-y-3">
          <p>Reset emails are not switched on yet.</p>
          <p><strong>Staff:</strong> ask an owner to reset it from the Team page.</p>
          <p><strong>Owner:</strong> set a new temporary password in the hosting panel.</p>
        </div>
      )}
      <Link href="/admin/login" className="mt-6 inline-block font-semibold text-blue underline">Back to sign in</Link>
    </LoginFrame>
  );
}
