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
    // Printed on the promotional poster. Shown publicly only after confirmation in Admin > Settings.
    secondPhone: "+91 74834 37954",
    secondPhoneConfirmed: false,
    whatsapp: "+91 80504 22849",
    whatsappConfirmed: false,
    email: "info@sampurnapathshala.com",
    hours: "",
    mapQuery: "Canara Bank Layout, Vidyaranyapura Post, Bengaluru 560097",
    instagram: "",
    facebook: "",
    linkedin: "",
    youtube: "",
  },
  home: {
    headline: "Your Global Education Journey Starts Here.",
    subline:
      "From choosing the right university to stepping onto your international campus, Sampurna Pathshala guides you at every step.",
    announcement: "",
    announcementLink: "",
  },
  founder: { name: "", title: "", photoUrl: "", biography: "", background: "", message: "", published: false },
  popup: { delayed: true, delaySeconds: 60, exitIntent: true },
  legal: { reviewed: false, grievanceContact: "", effectiveDate: "" },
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

export const enquiryStatuses = {
  new: "New enquiry",
  contacted: "Contacted",
  counselling_scheduled: "Counselling scheduled",
  profile_evaluated: "Profile evaluated",
  university_shortlisted: "University shortlisted",
  application_initiated: "Application initiated",
  offer_received: "Offer received",
  visa_process: "Visa process",
  enrolled: "Successfully enrolled",
  closed: "Closed / Not proceeding",
} as const;
export type EnquiryStatus = keyof typeof enquiryStatuses;

export const consentText =
  "I am 18 or older, or I am the student's parent or guardian. I agree that SAMPURNA PATHSHALA PRIVATE LIMITED may use these details to answer my enquiry by phone, WhatsApp or email, as described in the Privacy Policy. I can withdraw this consent at any time.";
export const marketingText = "Also send me admission deadlines and scholarship news by email. Optional.";
export const newsletterConsentText =
  "I am 18 or older. I agree to receive study abroad updates by email from SAMPURNA PATHSHALA PRIVATE LIMITED. I can unsubscribe at any time.";

export const areaName = (slug: string) => areas[slug as keyof typeof areas] ?? slug;
export const levelName = (slug: string) => levels[slug as keyof typeof levels] ?? slug;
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
