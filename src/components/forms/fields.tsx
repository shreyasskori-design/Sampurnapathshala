"use client";
import { useId, type ComponentProps, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import Script from "next/script";
import { consentText } from "@/lib/site";

type Base = { label: string; error?: string; hint?: string; optional?: boolean; wide?: boolean };

function Shell({ label, error, hint, optional, wide, id, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1.5 block text-[.97rem] font-semibold">
        {label}{optional && <span className="font-normal text-slate"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}
const described = (id: string, error?: string, hint?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export function Input({ label, error, hint, optional, wide, ...props }: Base & ComponentProps<"input">) {
  const id = useId();
  return <Shell {...{ label, error, hint, optional, wide, id }}><input id={id} className="field" aria-invalid={!!error} aria-required={!optional} aria-describedby={described(id, error, hint)} {...props} /></Shell>;
}
export function Area({ label, error, hint, optional, wide = true, ...props }: Base & ComponentProps<"textarea">) {
  const id = useId();
  return <Shell {...{ label, error, hint, optional, wide, id }}><textarea id={id} rows={4} className="field" aria-invalid={!!error} aria-describedby={described(id, error, hint)} {...props} /></Shell>;
}
export function Select({ label, error, hint, optional, wide, options, placeholder = "Choose", ...props }: Base & ComponentProps<"select"> & { options: readonly string[]; placeholder?: string }) {
  const id = useId();
  return (
    <Shell {...{ label, error, hint, optional, wide, id }}>
      <select id={id} className="field" aria-invalid={!!error} aria-describedby={described(id, error, hint)} {...props}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </Shell>
  );
}

export function Consent({ error, text = consentText, ...props }: { error?: string; text?: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div className="sm:col-span-2">
      <div className="flex gap-3">
        <input id={id} type="checkbox" className="mt-1 size-5 shrink-0 accent-blue" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
        <label htmlFor={id} className="text-[.95rem] leading-snug text-slate">
          {text} <Link href="/legal/privacy-policy" target="_blank" className="font-semibold text-blue underline underline-offset-2">Read the Privacy Policy</Link>
        </label>
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}

const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
/** Hidden field that only automated senders fill, plus the optional Turnstile check. */
export function Guards({ trap, holder }: { trap: RefObject<HTMLInputElement | null>; holder: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={holder}>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Leave this empty<input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {turnstileKey && <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" /><div className="cf-turnstile" data-sitekey={turnstileKey} /></>}
    </div>
  );
}
export function Problem({ message }: { message?: string }) {
  return <p role="alert" className={message ? "rounded-md bg-[#fbeceb] px-4 py-3 text-[.97rem] font-semibold text-danger" : "sr-only"}>{message}</p>;
}
