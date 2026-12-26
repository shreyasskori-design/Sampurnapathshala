import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/ui";
import { currentUser } from "@/lib/auth";
import { signIn } from "../actions";
import { LoginFrame } from "./frame";

export default async function Login({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  if (await currentUser()) redirect("/admin");
  return (
    <LoginFrame title="Staff sign in">
      {(await searchParams).reset && <p role="status" className="mt-6 rounded-md bg-[#eef6dd] px-4 py-2.5 font-semibold text-leafink">Password changed. Sign in with the new one.</p>}
      <ActionForm action={signIn} button="Sign in" className="mt-6">
        <label className="block font-semibold">Email<input name="email" type="email" required autoComplete="username" className="field mt-1.5 font-normal" /></label>
        <label className="block font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1.5 font-normal" /></label>
      </ActionForm>
      <Link href="/admin/login/forgot" className="mt-6 inline-block font-semibold text-blue underline">Forgotten your password?</Link>
    </LoginFrame>
  );
}
