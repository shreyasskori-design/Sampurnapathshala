"use client";
import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { newsletterSchema, registrationSchema } from "@/lib/forms";
import { newsletterConsentText } from "@/lib/site";
import { Consent, Guards, Input, Problem, Select } from "./fields";
import { useSubmit } from "./use-submit";

function useForm(url: string, schema: z.ZodType, extra: object = {}) {
  const api = useSubmit(url);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = { ...Object.fromEntries(new FormData(form)), ...extra, consent: (form.elements.namedItem("consent") as HTMLInputElement).checked } as Record<string, unknown>;
    delete values["cf-turnstile-response"];
    const parsed = schema.safeParse(values);
    const found: Record<string, string> = {};
    if (!parsed.success) for (const issue of parsed.error.issues) found[String(issue.path[0])] ??= issue.message;
    setErrors(found);
    if (!parsed.success) return (form.elements.namedItem(Object.keys(found)[0]) as HTMLElement | null)?.focus();
    const answer = await api.send(values);
    if (!answer.ok) setErrors(answer.fields ?? {});
  };
  return { ...api, errors, onSubmit };
}

export function NewsletterForm({ destinations }: { destinations: string[] }) {
  const { onSubmit, errors, busy, result, trap, holder } = useForm("/api/newsletter", newsletterSchema);
  if (result?.ok) return <div role="status" className="rounded-lg bg-white p-7"><h3 className="h-sub">Check your inbox</h3><p className="mt-2 text-slate">{result.message}</p></div>;
  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-4 rounded-lg bg-white p-6 sm:grid-cols-2 sm:p-8">
      <Input label="Name" name="name" autoComplete="name" error={errors.name} />
      <Input label="Email address" name="email" type="email" autoComplete="email" error={errors.email} />
      <Select label="Country of interest" name="country" optional wide options={destinations} error={errors.country} />
      <Consent name="consent" text={newsletterConsentText} error={errors.consent} />
      <div className="sm:col-span-2">
        <Guards trap={trap} holder={holder} />
        <Problem message={result && !result.ok ? result.message : undefined} />
        <button disabled={busy} className="btn btn-primary mt-2 w-full sm:w-auto">{busy ? "Subscribing..." : "Subscribe"}</button>
      </div>
    </form>
  );
}

export function RegistrationForm({ eventId }: { eventId: number }) {
  const { onSubmit, errors, busy, result, trap, holder } = useForm("/api/registrations", registrationSchema, { eventId });
  if (result?.ok) return <div role="status" className="rounded-lg bg-sky p-7"><h3 className="h-sub">You are registered</h3><p className="mt-2 text-slate">{result.message}</p></div>;
  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-4 sm:grid-cols-2">
      <Input label="Full name" name="name" autoComplete="name" error={errors.name} />
      <Input label="Mobile number" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
      <Input label="Email address" name="email" type="email" autoComplete="email" error={errors.email} />
      <Input label="Current city" name="city" optional autoComplete="address-level2" error={errors.city} />
      <Consent name="consent" error={errors.consent} />
      <div className="sm:col-span-2">
        <Guards trap={trap} holder={holder} />
        <Problem message={result && !result.ok ? result.message : undefined} />
        <button disabled={busy} className="btn btn-primary mt-2 w-full sm:w-auto">{busy ? "Registering..." : "Reserve my place"}</button>
      </div>
    </form>
  );
}
