"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { contactStep, studyFields } from "@/lib/forms";
import { areas, marketingText } from "@/lib/site";
import { Area, Consent, Guards, Input, Problem, Select } from "./fields";
import { budgets, degrees, englishTests, experience, intakes, qualifications } from "./options";
import { WhatsAppFollowUp } from "./whatsapp-follow-up";
import { campaign, useSubmit } from "./use-submit";

const schema = contactStep.extend(studyFields);
type In = z.input<typeof schema>;
type Out = z.output<typeof schema>;
const steps = [
  { title: "How we reach you", fields: ["name", "phone", "email", "city", "whatsapp", "consent"] },
  { title: "Your study plan", fields: ["qualification", "score", "destination", "course", "degree", "intake"] },
  { title: "Useful details", fields: ["englishTest", "workExperience", "budget", "preferredDate", "message"] },
] as const;

export function ConsultationForm({ destinations, destination = "", course = "", subject = "", onDone }: {
  destinations: string[]; destination?: string; course?: string; subject?: string; onDone?: () => void;
}) {
  const pathname = usePathname();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const submissionId = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const { send, busy, result, trap, holder } = useSubmit("/api/enquiries");
  const { register, handleSubmit, trigger, getValues, setError, formState: { errors } } = useForm<In, unknown, Out>({
    resolver: zodResolver(schema), mode: "onTouched",
    defaultValues: { name: "", phone: "", email: "", city: "", whatsapp: "", marketing: false, destination, course },
  });
  const [reference, setReference] = useState("");
  const intakeList = useMemo(() => intakes(), []);
  const today = useMemo(() => new Date().toLocaleDateString("en-CA"), []);

  useEffect(() => { if (moved.current) heading.current?.focus(); }, [step, reference]);

  const payload = (data: object, complete: boolean) => ({
    ...data, complete, kind: "consultation", subject, sourcePath: pathname, utm: campaign(),
    submissionId: (submissionId.current ||= crypto.randomUUID()),
  });
  const go = (to: number) => { moved.current = true; setDirection(to > step ? 1 : -1); setStep(to); };

  const next = async () => {
    if (!(await trigger([...steps[step].fields]))) return;
    if (step === 0) {
      // Keeps the contact details even if the visitor stops here. They have already agreed above.
      const answer = await send(payload({ ...getValues(), preferredDate: "" }, false));
      if (!answer.ok) {
        for (const [k, message] of Object.entries(answer.fields ?? {})) setError(k as keyof In, { message });
        return;
      }
    }
    go(step + 1);
  };
  const finish = () => handleSubmit(async (data) => {
    const answer = await send(payload(data, true));
    if (answer.ok) { moved.current = true; setReference(answer.reference ?? ""); }
  }, (invalid) => {
    const first = steps.findIndex((s) => s.fields.some((f) => f in invalid));
    if (first >= 0) go(first);
  })();

  if (reference) return (
    <div className="py-6" role="status">
      <svg viewBox="0 0 120 60" className="w-32" fill="none" aria-hidden="true"><path className="draw" pathLength={1} d="M6 32C30 44 44 56 48 56 62 40 84 18 114 6" stroke="var(--color-leaf)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <h2 ref={heading} tabIndex={-1} className="h-sub mt-5 outline-none">Your request is with our counsellors</h2>
      <p className="mt-3 text-slate">We will contact you on the number you gave us. Your reference is <strong className="text-navy">{reference}</strong>.</p>
      <p className="mt-3 text-slate">Before we speak, keep your marksheets, any test score and a rough budget to hand.</p>
      <div className="mt-1 flex flex-wrap items-end gap-3"><WhatsAppFollowUp reference={reference} />{onDone && <button type="button" onClick={onDone} className="btn btn-primary">Close</button>}</div>
    </div>
  );

  const f = (name: keyof In) => ({ ...register(name), error: errors[name]?.message as string | undefined });
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (step < 2) void next(); else void finish(); }} className="relative">
      <div className="flex items-center gap-2" aria-hidden="true">
        {steps.map((s, i) => <span key={s.title} className="h-1 flex-1 overflow-hidden rounded bg-line"><span className={`block h-full origin-left bg-leafink transition-transform duration-500 ${i <= step ? "scale-x-100" : "scale-x-0"}`} /></span>)}
      </div>
      <h2 ref={heading} tabIndex={-1} className="h-sub mb-5 mt-5 outline-none">{steps[step].title}<span className="sr-only">, step {step + 1} of 3</span></h2>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={{ opacity: 0, x: 28 * direction }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 * direction }} transition={{ duration: 0.22 }} className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          {step === 0 && <>
            <Input label="Full name" autoComplete="name" {...f("name")} />
            <Input label="Mobile number" type="tel" autoComplete="tel" placeholder="98765 43210" {...f("phone")} />
            <Input label="Email address" type="email" autoComplete="email" {...f("email")} />
            <Input label="Current city" autoComplete="address-level2" {...f("city")} />
            <Input label="WhatsApp number" optional wide type="tel" hint="Only if it differs from your mobile number" {...f("whatsapp")} />
            <Consent {...f("consent")} />
            <label className="flex gap-3 text-[.95rem] leading-snug text-slate sm:col-span-2"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-blue" {...register("marketing")} />{marketingText}</label>
          </>}
          {step === 1 && <>
            <Select label="Current qualification" optional options={qualifications} {...f("qualification")} />
            <Input label="Percentage or CGPA" optional placeholder="78% or 8.1" {...f("score")} />
            <Select label="Study destination" optional options={[...destinations, "Not decided"]} {...f("destination")} />
            <Select label="Course area" optional options={[...Object.values(areas), "Not decided"]} {...f("course")} />
            <Select label="Preferred degree" optional options={degrees} {...f("degree")} />
            <Select label="Preferred intake" optional options={intakeList} {...f("intake")} />
          </>}
          {step === 2 && <>
            <Select label="IELTS, PTE or TOEFL" optional options={englishTests} {...f("englishTest")} />
            <Select label="Work experience" optional options={experience} {...f("workExperience")} />
            <Select label="Approximate budget" optional options={budgets} {...f("budget")} />
            <Input label="Preferred counselling date" optional type="date" min={today} {...f("preferredDate")} />
            <Area label="Anything else we should know" optional {...f("message")} />
          </>}
        </motion.div>
      </AnimatePresence>
      <Guards trap={trap} holder={holder} />
      <div className="mt-5"><Problem message={result && !result.ok ? result.message : undefined} /></div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {step > 0 && <button type="button" onClick={() => go(step - 1)} className="btn btn-line">Back</button>}
        <button type="submit" disabled={busy} className="btn btn-primary flex-1 sm:flex-none">{busy ? "Saving..." : step < 2 ? "Continue" : "Request my consultation"}</button>
      </div>
    </form>
  );
}
