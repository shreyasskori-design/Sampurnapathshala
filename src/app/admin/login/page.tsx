import Image from "next/image";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/ui";
import { currentUser } from "@/lib/auth";
import { signIn } from "../actions";

export default async function Login() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-sky p-5">
      <div className="w-full max-w-md rounded-lg bg-white p-8">
        <Image src="/brand/logo-compact-on-light.svg" alt="Sampurna Pathshala" width={160} height={94} unoptimized />
        <h1 className="mt-6 text-3xl">Staff sign in</h1>
        <ActionForm action={signIn} button="Sign in" className="mt-6">
          <label className="block font-semibold">Email<input name="email" type="email" required autoComplete="username" className="field mt-1.5 font-normal" /></label>
          <label className="block font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1.5 font-normal" /></label>
        </ActionForm>
        <p className="mt-6 text-sm text-slate">Forgotten your password? An owner can reset it from the Team page.</p>
      </div>
    </main>
  );
}
