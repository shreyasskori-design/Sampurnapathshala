import { enquiryStatuses, indianDay, type EnquiryStatus } from "./site";

/** Rules for moving a student through the pipeline. No database here, so every rule can be tested by itself. */
const order = Object.keys(enquiryStatuses) as EnquiryStatus[];
export const closedStatuses: EnquiryStatus[] = ["enrolled", "closed"];
export const isOpen = (status: EnquiryStatus) => !closedStatuses.includes(status);

/** The moments reports are built from, and the stage that sets each one. */
const milestoneStages = {
  attemptedAt: "contact_attempted", contactedAt: "contacted", qualifiedAt: "qualified", counselledAt: "counselling_completed",
  appliedAt: "application_initiated", submittedAt: "application_submitted", offerAt: "offer_received", enrolledAt: "enrolled",
} as const satisfies Record<string, EnquiryStatus>;
export type Milestones = Record<keyof typeof milestoneStages, Date | null>;

/**
 * Sets the milestones a stage implies and keeps the dates already recorded. Moving back clears later ones, so a wrong click
 * never stays in the reports. Closing keeps them all, because the lead did get that far.
 */
export function milestonesFor(now: Milestones, next: EnquiryStatus, at = new Date()): Partial<Milestones> {
  if (next === "closed") return {};
  const reached = order.indexOf(next);
  return Object.fromEntries((Object.keys(milestoneStages) as (keyof Milestones)[]).map((k) => [k, order.indexOf(milestoneStages[k]) <= reached ? (now[k] ?? at) : null]));
}

/** Days until the next follow-up when staff do not choose a date. */
const followUpDays: Record<EnquiryStatus, number | null> = {
  new: 0, contact_attempted: 1, contacted: 2, qualified: 2, counselling_scheduled: 1, counselling_completed: 2,
  application_initiated: 5, application_submitted: 14, offer_received: 3, visa_process: 7, enrolled: null, closed: null,
};
/** Every open lead always has a next date. A chosen date wins unless the stage changed and that date has already come. */
export function nextFollowUp(status: EnquiryStatus, chosen: string | null, changed: boolean, today = indianDay()) {
  const days = followUpDays[status];
  if (days === null) return null;
  if (chosen && !(changed && chosen <= today)) return chosen;
  return addDays(today, days);
}
export const addDays = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** A new enquiry is due the same day, or the next day once the office has closed at 6 pm. */
export function firstFollowUp(at = new Date()) {
  const india = new Date(at.getTime() + 19_800_000);
  return addDays(india.toISOString().slice(0, 10), india.getUTCHours() >= 18 ? 1 : 0);
}

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "May 2027" as 2027-05, so that start months sort by date. Anything else is null. */
export function startMonth(intake: string) {
  const [, name, year] = /^([A-Z][a-z]+) (20\d{2})$/.exec(intake.trim()) ?? [];
  const m = monthNames.indexOf(name) + 1;
  return m ? `${year}-${String(m).padStart(2, "0")}` : null;
}

/**
 * The shortest race in the year. Complete UK applications for May should go out by 28 February, so a new lead is called the
 * same day until 20 February, and is offered September after that. These are our planning dates, not a university's deadline.
 */
export function startAdvice(l: { destination: string; intake: string; status: EnquiryStatus; attemptedAt: Date | null; appliedAt: Date | null }, today = indianDay()): "call_today" | "offer_september" | null {
  const start = startMonth(l.intake);
  if (!start?.endsWith("-05") || !/united kingdom|\buk\b/i.test(l.destination) || !isOpen(l.status) || l.appliedAt) return null;
  if (today > `${start.slice(0, 4)}-02-20`) return "offer_september";
  return l.attemptedAt ? null : "call_today";
}

export const lostReasons = {
  no_reply: "Never replied", not_ready: "Not ready yet", budget: "Budget", eligibility: "Not eligible", competitor: "Chose another consultancy",
  plans_changed: "No longer going abroad", wrong_number: "Wrong number or not a student", duplicate: "Duplicate", other: "Other",
} as const;
export const likelihoods = { high: "High", medium: "Medium", low: "Low" } as const;

/* ---------- Where a lead came from ---------- */
export const channels = {
  google_search: "Google and other search", google_business: "Google Business Profile", google_ads: "Google Ads", meta_ads: "Meta Ads",
  instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", whatsapp: "WhatsApp", email: "Email", phone: "Phone call", walk_in: "Office visit",
  referral: "Referral from a person", event: "Event or fair", college: "College or partner", other: "Other website or campaign", direct: "Website, source unknown",
} as const;
export type Channel = keyof typeof channels;

/** Reads campaign tags first, then the site the visitor came from. "ad" marks a Google Ads click, which carries no tags of its own. */
export function channelOf(utm: Record<string, string>): Channel {
  const source = (utm.utm_source ?? "").toLowerCase(), medium = (utm.utm_medium ?? "").toLowerCase();
  const paid = /^(cpc|ppc|paid.*|ads?|paid)$/.test(medium);
  if (utm.ad === "google") return "google_ads";
  if (source) {
    if (/gbp|gmb|business.?profile/.test(`${source} ${medium} ${(utm.utm_campaign ?? "").toLowerCase()}`)) return "google_business";
    if (/google/.test(source)) return paid ? "google_ads" : "google_search";
    if (/^(ig|instagram|fb|facebook|meta)\b/.test(source)) return paid ? "meta_ads" : /^(ig|instagram)/.test(source) ? "instagram" : "facebook";
    if (/linkedin/.test(source)) return "linkedin";
    if (/whatsapp|^wa$/.test(source)) return "whatsapp";
    if (/mail|newsletter|brevo/.test(`${source} ${medium}`)) return "email";
    return "other";
  }
  const from = (utm.source_site ?? "").toLowerCase();
  if (!from) return "direct";
  if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com)$/.test(from)) return "google_search";
  if (/(^|\.)instagram\.com$/.test(from)) return "instagram";
  if (/(^|\.)(facebook\.com|fb\.com)$/.test(from)) return "facebook";
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(from)) return "linkedin";
  if (/(^|\.)whatsapp\.com$/.test(from)) return "whatsapp";
  if (/^mail\./.test(from)) return "email";
  return "other";
}
