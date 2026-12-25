"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { WhatsAppIcon } from "@/components/site/client-extras";
import { useWhatsApp } from "@/components/site/consult";
import { contactStep, studyFields } from "@/lib/forms";
import { waHref, type enquiryKinds } from "@/lib/site";
import { WhatsAppFollowUp } from "./whatsapp-follow-up";
import { Area, Consent, Guards, Input, Problem, Select } from "./fields";
import { degrees, intakes } from "./options";
import { campaign, useSubmit } from "./use-submit";

const schema = contactStep.pick({ name: true, email: true, phone: true, consent: true })
  .extend({ city: studyFields.destination, degree: studyFields.degree, intake: studyFields.intake, message: studyFields.message, preferredDate: studyFields.preferredDate });
type In = z.input<typeof schema>;

/** One form for general, country, university, course, scholarship and callback enquiries. */
export function EnquiryForm({ kind, destination = "", course = "", subject = "" }: {
  kind: Exclude<keyof typeof enquiryKinds, "consultation">; destination?: string; course?: string; subject?: string;
}) {
  const pathname = usePathname();
  const id = useRef("");
  const { send, busy, result, trap, holder } = useSubmit("/api/enquiries");
  const whatsapp = useWhatsApp();
  const { register, handleSubmit, setError, getValues, formState: { errors } } = useForm<In, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), mode: "onTouched" });
  const f = (name: keyof In) => ({ ...register(name), error: errors[name]?.message as string | undefined });
  const submit = () => handleSubmit(async (data) => {
    const answer = await send({ ...data, kind, destination, course, subject, sourcePath: pathname, utm: campaign(), submissionId: (id.current ||= crypto.randomUUID()) });
    if (!answer.ok) for (const [k, message] of Object.entries(answer.fields ?? {})) setError(k as keyof In, { message });
  })();

  // The visitor sends this message from their own phone, so nothing is stored until they do.
  const chat = () => {
    const v = getValues();
    const lines = ["Hello Sampurna Pathshala, I have a question about studying abroad.", v.name && `Name: ${v.name}`, v.city && `City: ${v.city}`, destination && `Country: ${destination}`, course && `Course: ${course}`, kind === "university" || kind === "scholarship" ? subject && `About: ${subject}` : "", v.degree && `Degree: ${v.degree}`, v.intake && `Intake: ${v.intake}`, v.message && `Question: ${v.message}`];
    window.open(waHref(whatsapp, lines.filter(Boolean).join("\n")), "_blank", "noopener");
  };

  if (result?.ok) return (
    <div role="status" className="rounded-lg bg-sky p-7">
      <h3 className="h-sub">Thank you. We have your enquiry.</h3>
      <p className="mt-2 text-slate">A counsellor will contact you. Your reference is <strong className="text-navy">{result.reference}</strong>.</p>
      <WhatsAppFollowUp reference={result.reference ?? ""} />
    </div>
  );
  const study = kind === "country" || kind === "university" || kind === "course";
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }} className="relative grid gap-x-5 gap-y-4 sm:grid-cols-2">
      <Input label="Full name" autoComplete="name" {...f("name")} />
      <Input label="Mobile number" type="tel" autoComplete="tel" placeholder="98765 43210" {...f("phone")} />
      <Input label="Email address" type="email" autoComplete="email" wide={kind === "callback"} {...f("email")} />
      {kind !== "callback" && <Input label="Current city" optional autoComplete="address-level2" {...f("city")} />}
      {study && <><Select label="Preferred degree" optional options={degrees} {...f("degree")} /><Select label="Preferred intake" optional options={intakes()} {...f("intake")} /></>}
      {kind === "callback" ? <Input label="Best time to call" optional wide placeholder="Weekdays after 5 pm" {...f("message")} /> : <Area label="Your question" optional {...f("message")} />}
      <Consent {...f("consent")} />
      <div className="sm:col-span-2">
        <Guards trap={trap} holder={holder} />
        <Problem message={result && !result.ok ? result.message : undefined} />
        <button type="submit" disabled={busy} className="btn btn-primary mt-2 w-full sm:w-auto">{busy ? "Sending..." : kind === "callback" ? "Ask for a call" : "Send enquiry"}</button>
        {whatsapp && kind !== "callback" && <button type="button" onClick={chat} className="btn btn-line mt-2 w-full sm:ml-3 sm:w-auto"><WhatsAppIcon className="size-5" />Ask on WhatsApp instead</button>}
      </div>
    </form>
  );
}
