"use client";
import Link from "next/link";
import { useActionState } from "react";

type State = { ok: boolean; message: string } | null;
export function TokenPage(p: { token?: string; action: (s: State, f: FormData) => Promise<State>; title: string; text: string; button: string; done: string; doneText: string }) {
  const [state, action, busy] = useActionState(p.action, null);
  return (
    <div className="wrap grid min-h-[60vh] max-w-3xl content-center py-20">
      {state?.ok ? <div role="status"><h1 className="h-page">{p.done}</h1><p className="lead mt-5">{p.doneText}</p><Link href="/" className="btn btn-primary mt-8">Go to the home page</Link></div> : (
        <form action={action}><h1 className="h-page">{p.title}</h1><p className="lead mt-5">{p.token ? p.text : "This address is incomplete. Please open the link from your email again."}</p><input type="hidden" name="token" value={p.token ?? ""} />{state && <p role="alert" className="mt-5 font-semibold text-danger">{state.message}</p>}{p.token && <button disabled={busy} className="btn btn-primary mt-8">{p.button}</button>}</form>
      )}
    </div>
  );
}
