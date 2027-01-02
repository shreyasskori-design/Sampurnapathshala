/**
 * Central configuration. Values here are the defaults; anything saved in
 * Admin > Settings overrides them without a code change.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sampurnapathshala.com").replace(/\/$/, "");

export const COMPANY_NAME = "SAMPURNA PATHSHALA PRIVATE LIMITED";
export const BRAND = "Sampurna Pathshala";

export const defaultSettings = {
  company: {
    addressLine: "#140C, 8th Main, Canara Bank Layout, Vidyaranyapura Post",
    city: "Bengaluru",
    postcode: "560097",
    region: "Karnataka",
    phone: "+91 86183 34698",
    secondPhone: "+91 74834 37954",
    whatsapp: "+91 86183 34698",
    email: "info@sampurnapathshala.com",
    hours: "10 am to 6 pm, every day",
    mapQuery: "140C, 8th Main, Canara Bank Layout, Vidyaranyapura Post, Bengaluru 560097",
    instagram: "https://www.instagram.com/sampathshala/",
    facebook: "https://www.facebook.com/Sampathshala/",
    linkedin: "https://www.linkedin.com/company/sampurnapathshala",
    youtube: "",
  },
  home: {
    headline: "Your Global Education Journey Starts Here.",
    subline:
      "From choosing the right university to stepping onto your international campus, Sampurna Pathshala guides you at every step.",
    statement: "Studying abroad is hundreds of small decisions. Wherever you live in India, we sit down with you and your family, online or in Bengaluru, and take them in the right order.",
    statementNote: "From the first conversation about marks and money to your first week on campus, one team keeps the whole picture in view.",
    servicesHeading: "One team, from first question to first week abroad",
    servicesText: "Studying abroad usually means dealing with a counsellor, a bank, a visa desk, a travel agent and a landlord separately. We manage these services through our own operations, teams and established partnerships, so you deal with one office.",
    reasons: [
      { title: "An honest reading first", text: "We tell you how your marks, gaps and budget are likely to be read, even when the answer is not the one you hoped for." },
      { title: "One office for everything", text: "Applications, loans, visa papers, a room and a flight affect each other. The same team keeps all of them on one timeline." },
      { title: "Sources you can open", text: "Visa and work rules on this site link to the official page and show the date we checked it." },
      { title: "Your words, your documents", text: "We give feedback on your statement. We never write a false one, and we never submit a paper that is not genuine." },
    ],
    closingHeading: "Your first conversation costs nothing",
    closingText: "Tell us where you are today. We will tell you what is realistic, and what to do next.",
  },
  about: {
    title: "Complete guidance, in the full sense of the word",
    intro: "Sampurna means complete, and pathshala means a place of learning. SAMPURNA PATHSHALA PRIVATE LIMITED is an overseas education consultancy for students across India who want to study abroad. We help you online or at our office in Bengaluru.",
    vision: "Every capable student in India should be able to weigh a global education on clear facts, whatever school or city they come from.",
    mission: "To guide students and their families through choosing, applying for, funding and beginning an education abroad, with honest advice and practical help at each step.",
    philosophy: "The best university for you is the one where your mind, your budget and your life all fit. A ranking knows nothing about two of those.",
    approach: [
      { title: "Listen", text: "The first conversation is about the student, not about a country or a commission." },
      { title: "Check", text: "We compare your profile with published entry rules and tell you where the gaps are." },
      { title: "Compare", text: "Two or three routes, side by side, with full costs and the risks of each." },
      { title: "Prepare", text: "Deadlines, documents, funding, visa and travel, with one checklist that you and your parents can both follow." },
    ],
    values: [
      { title: "Honesty", text: "We say what is unlikely as clearly as we say what is possible." },
      { title: "Care", text: "This is a family decision. We make time for everyone in it." },
      { title: "Accuracy", text: "We go to the official source and write down the date." },
      { title: "Your choice", text: "You decide on the university, the loan and the flight. We explain each choice, then handle the work." },
    ],
    commitments: [
      "Tell you which services our own team provides and which we provide with a partner",
      "Charge students nothing for our service, and tell you which outside costs to expect",
      "Never promise admission, a scholarship, a visa or a job",
      "Never submit a false or altered document",
      "Keep your personal information private, and delete it when you ask, as the law allows",
    ],
  },
  founder: { name: "", title: "", photoUrl: "", biography: "", background: "", message: "", published: false },
  popup: { delayed: true, delaySeconds: 60, exitIntent: true },
  legal: { grievanceContact: "", effectiveDate: "" },
  // Emails to students stay off until the company has read them and switched them on.
  automation: { dailyReminder: true, enquiryFollowUp: false, nurture: false },
  // The realistic scenario of the growth plan of 26 December 2026. These are planning assumptions, not forecasts.
  targets: {
    goal: 100, deadline: "2027-06-30", sentGoal: 120, sentDeadline: "2027-12-31",
    months: [
      { month: "2026-12", leads: "4", qualified: "2", counselled: "1", applied: "0", signups: "0" },
      { month: "2027-01", leads: "76", qualified: "34", counselled: "19", applied: "1", signups: "1" },
      { month: "2027-02", leads: "318", qualified: "128", counselled: "70", applied: "3", signups: "6" },
      { month: "2027-03", leads: "566", qualified: "228", counselled: "126", applied: "9", signups: "13" },
      { month: "2027-04", leads: "699", qualified: "284", counselled: "156", applied: "16", signups: "21" },
      { month: "2027-05", leads: "730", qualified: "299", counselled: "164", applied: "23", signups: "28" },
      { month: "2027-06", leads: "437", qualified: "186", counselled: "102", applied: "27", signups: "28" },
    ],
  },
};
export type Settings = typeof defaultSettings;
export type SettingsKey = keyof Settings;

export const areas = {
  "business-management": "Business and Management",
  engineering: "Engineering",
  "computer-science": "Computer Science",
  "artificial-intelligence": "Artificial Intelligence",
  "data-science": "Data Science",
  healthcare: "Healthcare",
  medicine: "Medicine",
  finance: "Finance",
  accounting: "Accounting",
  law: "Law",
  hospitality: "Hospitality",
  architecture: "Architecture",
  design: "Design",
  "media-communication": "Media and Communication",
  "social-sciences": "Social Sciences",
  sciences: "Natural Sciences",
} as const;

export const levels = {
  undergraduate: "Undergraduate",
  postgraduate: "Postgraduate",
  doctoral: "Doctoral",
  diploma: "Diploma",
  certificate: "Certificate",
} as const;

/** How many countries the home page and footer show before linking to the full list. */
export const MAIN_DESTINATIONS = 11;

/** A country gets its own "Universities in ..." page once it has this many listings. */
export const COUNTRY_LIST_MIN = 8;

/** "Study in Canada", "Study in the United Kingdom". */
export const withThe = (name: string) => (/^(United|Netherlands)/.test(name) ? `the ${name}` : name);
/** The name students type into a search box. */
const shortNames: Record<string, string> = { "united-states": "the USA", "united-kingdom": "the UK", "united-arab-emirates": "the UAE" };
export const shortName = (c: { slug: string; name: string }) => shortNames[c.slug] ?? withThe(c.name);
/** True when a guide's title or summary names the country. */
export const mentions = (c: { slug: string; name: string }, text: string) =>
  [c.name, shortName(c).replace("the ", "")].some((n) => new RegExp(`\\b${n}\\b`).test(text));

/** The one country a guide's title is about. Undefined when it names none or several. */
export function guideCountry<T extends { slug: string; name: string }>(title: string, countries: T[]) {
  const named = countries.filter((c) => mentions(c, title));
  return named.length === 1 ? named[0] : undefined;
}

type Guide = { slug: string; title: string; excerpt: string; category: string };
/** What to read after a guide: first about the same country, then the same category, then the newest. */
export function readNext<T extends Guide>(guide: Guide, all: T[], countries: { slug: string; name: string }[], count = 3): T[] {
  const about = (g: Guide) => countries.filter((c) => mentions(c, `${g.title} ${g.excerpt}`)).map((c) => c.slug);
  const own = about(guide);
  const rank = (g: Guide) => (about(g).some((c) => own.includes(c)) ? 0 : g.category === guide.category ? 1 : 2);
  return all.filter((g) => g.slug !== guide.slug).sort((a, b) => rank(a) - rank(b)).slice(0, count);
}

export const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const relationships = {
  partner: { label: "Official partner university", plural: "Official partner universities" },
  guidance: { label: "Available for student guidance", plural: "Available for student guidance" },
  discussion: { label: "Partnership under discussion", plural: "Under partnership discussion" },
} as const;

export const articleCategories = [
  "Study abroad guides", "University applications", "Scholarships", "IELTS and PTE", "Visa guidance",
  "Country comparisons", "Careers", "Student experiences", "Admission updates",
] as const;

export const eventKinds = [
  "University webinar", "Education fair", "Student counselling", "Admission workshop", "Scholarship session",
] as const;

export const enquiryKinds = {
  consultation: "Free consultation",
  general: "General enquiry",
  country: "Country enquiry",
  university: "University enquiry",
  course: "Course enquiry",
  scholarship: "Scholarship enquiry",
  callback: "Callback request",
} as const;

/** Public forms may only send the types above. Staff can also add a lead by hand. */
export const leadKinds = { ...enquiryKinds, staff: "Added by staff" } as const;

export const enquiryStatuses = {
  new: "New lead",
  contact_attempted: "Contact attempted",
  contacted: "Contacted",
  qualified: "Qualified",
  counselling_scheduled: "Counselling scheduled",
  counselling_completed: "Counselling completed",
  application_initiated: "Application initiated",
  application_submitted: "Application submitted",
  offer_received: "Offer received",
  visa_process: "Visa process",
  enrolled: "Enrolled at university",
  closed: "Lost / Not interested",
} as const;
export type EnquiryStatus = keyof typeof enquiryStatuses;

export const consentText =
  "I am 18 or older, or I am the student's parent or guardian. I agree that SAMPURNA PATHSHALA PRIVATE LIMITED may use these details to answer my enquiry by phone, WhatsApp or email, as described in the Privacy Policy. I can withdraw this consent at any time.";
export const marketingText = "Also send me admission deadlines and scholarship news by email. Optional.";
export const newsletterConsentText =
  "I am 18 or older. I agree to receive study abroad updates by email from SAMPURNA PATHSHALA PRIVATE LIMITED. I can unsubscribe at any time.";

export const areaName = (slug: string) => areas[slug as keyof typeof areas] ?? slug;
export const levelName = (slug: string) => levels[slug as keyof typeof levels] ?? slug;
export const serviceStages = {
  plan: { name: "Plan", line: "Decide what to study, where, and at which universities." },
  apply: { name: "Apply", line: "Send complete applications and answer every offer on time." },
  fund: { name: "Fund", line: "Scholarships and loans, worked out before the deposit is due." },
  visa: { name: "Visa", line: "A complete, truthful file and a calm interview." },
  travel: { name: "Travel and arrive", line: "A room, a flight, and someone to call when you land." },
} as const;
export const serviceDelivery = { own: "Our own team", partners: "With our partners" } as const;
/** True while a notice or promotion is inside its dates. */
export const isLive = (b: { startsAt: Date | string | null; endsAt: Date | string | null }, at = Date.now()) =>
  (!b.startsAt || new Date(b.startsAt).getTime() <= at) && (!b.endsAt || new Date(b.endsAt).getTime() > at);

export const fullAddress = (c: { addressLine: string; city: string; postcode: string; region: string }) =>
  `${c.addressLine}, ${c.city} – ${c.postcode}, ${c.region}, India`;

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (phone: string, text: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata",
});
/** Today's date in India, or the date a number of days before it, as YYYY-MM-DD. */
export const indianDay = (daysAgo = 0) => new Date(Date.now() + 19_800_000 - daysAgo * 86_400_000).toISOString().slice(0, 10);
export const formatDate = (d: Date | string | null | undefined) => (d ? dateFmt.format(new Date(d)) : "");
export const formatDateTime = (d: Date | string | null | undefined) => (d ? `${dateTimeFmt.format(new Date(d))} IST` : "");

export function formatFees(u: { tuitionMin: number | null; tuitionMax: number | null; currency: string }) {
  if (u.tuitionMin == null && u.tuitionMax == null) return null;
  const f = (n: number) => `${u.currency} ${n.toLocaleString("en-US")}`;
  if (u.tuitionMin === 0 && !u.tuitionMax) return "No extra tuition fee";
  if (u.tuitionMin == null) return `Up to ${f(u.tuitionMax!)} a year`;
  if (u.tuitionMin != null && u.tuitionMax != null && u.tuitionMin !== u.tuitionMax) return `${f(u.tuitionMin)} to ${u.tuitionMax.toLocaleString("en-US")} a year`;
  return `${f(u.tuitionMin)} a year`;
}
