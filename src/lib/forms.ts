import { z } from "zod";
import { enquiryKinds } from "./site";

// Zod's compiled validators need eval, which the site's security policy forbids.
z.config({ jitless: true });

const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const optional = (max = 160) => line(max).optional().default("");

/** Accepts +<country code> numbers, or a bare 10-digit Indian mobile, and stores them in +E.164 form. */
export function normalisePhone(input: string): string | null {
  const raw = input.trim();
  if (/[^\d\s()+.-]/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") || raw.startsWith("00")) {
    const intl = raw.startsWith("00") ? digits.slice(2) : digits;
    if (intl.startsWith("91")) return /^91[6-9]\d{9}$/.test(intl) ? `+${intl}` : null;
    return /^[1-9]\d{7,14}$/.test(intl) ? `+${intl}` : null;
  }
  const local = digits.replace(/^0/, "");
  if (/^[6-9]\d{9}$/.test(local)) return `+91${local}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  return null;
}

const phone = z.string().trim().min(1, "Enter your mobile number").transform((value, ctx) => {
  const result = normalisePhone(value);
  if (!result) {
    ctx.addIssue({ code: "custom", message: "Enter a 10-digit Indian mobile, or start with + and your country code" });
    return z.NEVER;
  }
  return result;
});
const optionalPhone = z.string().trim().optional().default("").transform((value, ctx) => {
  if (!value) return "";
  const result = normalisePhone(value);
  if (!result) {
    ctx.addIssue({ code: "custom", message: "Enter a valid number, or leave this empty" });
    return z.NEVER;
  }
  return result;
});

const name = line(100).min(2, "Enter your full name").regex(/^[^<>{}]*$/, "Remove the special characters");
const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Enter an email address like name@example.com"));
const consent = z.literal(true, { error: "Please tick this box so we may contact you" });

/** Fields that every public form sends for spam checks. */
export const guardFields = {
  website: z.string().max(200).optional().default(""),
  startedAt: z.number().int().optional().default(0),
  turnstile: z.string().max(4000).optional().default(""),
};

export const contactStep = z.object({
  name, email, phone, whatsapp: optionalPhone, city: line(80).min(2, "Enter the city you live in"), consent,
  marketing: z.boolean().optional().default(false),
});

export const studyFields = {
  qualification: optional(), score: optional(40), destination: optional(), course: optional(), degree: optional(), intake: optional(80),
  englishTest: optional(), workExperience: optional(), budget: optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date").or(z.literal("")).optional().default(""),
  message: optional(2000),
};

export const enquirySchema = contactStep.extend({
  ...studyFields, ...guardFields,
  city: optional(80),
  kind: z.enum(Object.keys(enquiryKinds) as [keyof typeof enquiryKinds, ...(keyof typeof enquiryKinds)[]]),
  submissionId: z.uuid(),
  complete: z.boolean().optional().default(true),
  subject: optional(200),
  sourcePath: optional(300),
  utm: z.record(z.string().max(40), z.string().max(200)).optional().default({}),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const newsletterSchema = z.object({ name, email, country: optional(80), consent, ...guardFields });
export const registrationSchema = z.object({ name, email, phone, city: optional(80), consent, eventId: z.number().int().positive(), ...guardFields });
