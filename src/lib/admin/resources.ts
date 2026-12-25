import type { MySqlTable } from "drizzle-orm/mysql-core";
import { t } from "@/db";
import { areas, articleCategories, eventKinds, levels, months, relationships } from "@/lib/site";

type Common = { name: string; label: string; help?: string; required?: boolean; wide?: boolean };
export type Field = Common & (
  | { type: "text" | "textarea" | "markdown" | "number" | "checkbox" | "date" | "datetime" | "image" | "lines" | "url" }
  | { type: "select" | "multi"; options: Record<string, string> }
  | { type: "reference"; to: "countries" | "universities" }
  | { type: "rows"; columns: { key: string; label: string; type?: "date" | "url" }[] }
);
export type Resource = {
  table: MySqlTable & Record<"id", never>; title: string; one: string; intro: string; nameField: string; columns: [field: string, label: string][];
  publicPath?: string; fields: Field[]; search: string[];
};
const same = (list: readonly string[]) => Object.fromEntries(list.map((x) => [x, x]));
const slug: Field = { name: "slug", label: "Web address name", type: "text", required: true, help: "Small letters, numbers and hyphens. Changing it later breaks old links." };
const sources: Field = { name: "sources", label: "Sources", type: "rows", wide: true, help: "Link the official page behind every fee, visa or entry fact.", columns: [{ key: "label", label: "Name" }, { key: "url", label: "Link", type: "url" }, { key: "checkedOn", label: "Checked on", type: "date" }] };
const published: Field = { name: "published", label: "Show on the website", type: "checkbox" };
const image: Field[] = [{ name: "imageUrl", label: "Image", type: "image", help: "Upload in Media, then choose it here." }, { name: "imageCredit", label: "Image credit", type: "text" }];
const order: Field = { name: "sortOrder", label: "Order", type: "number", help: "Lower numbers come first." };
const checkedOn: Field = { name: "checkedOn", label: "Facts last checked on", type: "date" };
const table = (x: unknown) => x as Resource["table"];
const long = (name: string, label: string, help?: string): Field => ({ name, label, type: "textarea", wide: true, help });

export const resources: Record<string, Resource> = {
  universities: {
    table: table(t.universities), title: "Universities", one: "university", nameField: "name", publicPath: "/universities", search: ["name", "city"],
    intro: "Add, edit or remove universities. New ones start as “Available for student guidance”.",
    columns: [["name", "Name"], ["city", "City"], ["relationship", "Relationship"], ["published", "Live"]],
    fields: [
      { name: "name", label: "Name", type: "text", required: true }, slug, { name: "countryId", label: "Country", type: "reference", to: "countries", required: true }, { name: "city", label: "City", type: "text" }, { name: "website", label: "Official website", type: "url" },
      { name: "relationship", label: "Relationship", type: "select", required: true, options: Object.fromEntries(Object.entries(relationships).map(([k, v]) => [k, v.label])), help: "Official partner needs a verification date and evidence below, and an owner or admin account." },
      { name: "partnerVerifiedOn", label: "Partnership verified on", type: "date" }, { name: "partnerEvidence", label: "Partnership evidence (private)", type: "text", help: "For example: signed agreement, file name, date. Never shown publicly." },
      long("overview", "Overview"), { name: "levels", label: "Degree levels", type: "multi", options: { ...levels }, wide: true }, { name: "areas", label: "Subjects", type: "multi", options: { ...areas }, wide: true }, { name: "intakes", label: "Intakes", type: "multi", options: same(months), wide: true },
      { name: "currency", label: "Currency code", type: "text", help: "GBP, USD, EUR..." }, { name: "tuitionMin", label: "Lowest yearly tuition", type: "number" }, { name: "tuitionMax", label: "Highest yearly tuition", type: "number" }, { name: "tuitionNote", label: "Tuition note", type: "text" },
      long("entryRequirements", "Entry requirements"), long("englishRequirements", "English requirements"), long("deadlines", "Application deadlines"), long("scholarships", "Scholarships"),
      ...image, sources, checkedOn, { name: "featured", label: "Feature at the top of lists", type: "checkbox" }, published,
    ],
  },
  programmes: {
    table: table(t.programmes), title: "Programmes", one: "programme", nameField: "title", search: ["title"], intro: "Individual courses offered by a university.",
    columns: [["title", "Programme"], ["level", "Level"], ["area", "Subject"]],
    fields: [{ name: "title", label: "Programme name", type: "text", required: true }, { name: "universityId", label: "University", type: "reference", to: "universities", required: true }, { name: "area", label: "Subject", type: "select", options: { ...areas }, required: true }, { name: "level", label: "Level", type: "select", options: { ...levels }, required: true }, { name: "duration", label: "Length", type: "text" }, { name: "url", label: "Programme page", type: "url" }],
  },
  countries: {
    table: table(t.countries), title: "Destinations", one: "destination", nameField: "name", publicPath: "/destinations", search: ["name"], intro: "One page per country. Visa and work facts need an official source and a date.",
    columns: [["name", "Name"], ["checkedOn", "Checked"], ["published", "Live"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, slug, { name: "capital", label: "Capital", type: "text" }, { name: "currency", label: "Currency code", type: "text" }, long("summary", "Summary"), { name: "whyStudy", label: "Reasons to study here", type: "lines", wide: true, help: "One per line." }, long("educationSystem", "Education system"), { name: "popularCourses", label: "Popular courses", type: "lines", wide: true, help: "One per line. Names that match a subject become links." }, long("admissionRequirements", "Admission requirements"), long("englishRequirements", "English requirements"), long("tuition", "Tuition fees"), long("livingCosts", "Living costs"), long("scholarships", "Scholarships"), long("visa", "Student visa", "Use only official government pages, and list them under Sources."), long("postStudyWork", "Work after study"),
      { name: "timeline", label: "Timeline", type: "rows", wide: true, columns: [{ key: "when", label: "When" }, { key: "what", label: "What happens" }] }, { name: "faqs", label: "Questions", type: "rows", wide: true, columns: [{ key: "q", label: "Question" }, { key: "a", label: "Answer" }] }, ...image, sources, checkedOn, order, published],
  },
  courses: {
    table: table(t.courses), title: "Subjects", one: "subject", nameField: "name", publicPath: "/courses", search: ["name"], intro: "Subject landing pages. The address name must match a subject code for university lists to appear.",
    columns: [["name", "Name"], ["sortOrder", "Order"], ["published", "Live"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, slug, long("summary", "Summary"), long("overview", "What you study"), { name: "levels", label: "Levels", type: "multi", options: { ...levels }, wide: true }, { name: "specialisations", label: "Specialisations", type: "lines", wide: true, help: "One per line." }, long("entryProfile", "Who it suits"), { name: "careers", label: "Careers", type: "lines", wide: true, help: "One per line." }, long("goodToKnow", "Before you commit"), order, published],
  },
  scholarships: {
    table: table(t.scholarships), title: "Scholarships", one: "scholarship", nameField: "name", search: ["name", "provider"], intro: "List only awards you have checked on the provider's own page.",
    columns: [["name", "Name"], ["provider", "Provider"], ["checkedOn", "Checked"], ["published", "Live"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, slug, { name: "provider", label: "Provider", type: "text" }, { name: "countryId", label: "Country", type: "reference", to: "countries" }, { name: "level", label: "Level", type: "text" }, { name: "amount", label: "Value", type: "text" }, { name: "deadline", label: "Deadline", type: "text" }, { name: "url", label: "Official page", type: "url", required: true }, long("eligibility", "Who can apply"), checkedOn, published],
  },
  articles: {
    table: table(t.articles), title: "Guides", one: "guide", nameField: "title", publicPath: "/blog", search: ["title"], intro: "Articles for the Guides section. Set a future date to publish later.",
    columns: [["title", "Title"], ["category", "Category"], ["publishedAt", "Published"], ["published", "Live"]],
    fields: [{ name: "title", label: "Title", type: "text", required: true, wide: true }, slug, { name: "category", label: "Category", type: "select", options: same(articleCategories), required: true }, long("excerpt", "Short summary"), { name: "body", label: "Article", type: "markdown", wide: true, required: true, help: "## makes a heading, **bold**, - a list item, [text](https://...) a link." }, { name: "author", label: "Author", type: "text", required: true }, { name: "publishedAt", label: "Publish date and time (IST)", type: "datetime", help: "Empty means now." }, ...image, sources, published],
  },
  events: {
    table: table(t.events), title: "Events", one: "event", nameField: "title", publicPath: "/events", search: ["title"], intro: "Webinars, fairs and workshops. Registrations open as soon as an event is live.",
    columns: [["title", "Title"], ["startsAt", "Starts"], ["mode", "Format"], ["published", "Live"]],
    fields: [{ name: "title", label: "Title", type: "text", required: true, wide: true }, slug, { name: "kind", label: "Type", type: "select", options: same(eventKinds), required: true }, long("summary", "Short summary"), { name: "body", label: "Details", type: "markdown", wide: true }, { name: "startsAt", label: "Starts (IST)", type: "datetime", required: true }, { name: "endsAt", label: "Ends (IST)", type: "datetime" }, { name: "mode", label: "Format", type: "select", options: { online: "Online", in_person: "In person" }, required: true }, { name: "location", label: "Address, if in person", type: "text" }, { name: "meetingUrl", label: "Joining link (private)", type: "url", help: "Sent to registered students only." }, { name: "capacity", label: "Places available", type: "number", help: "Empty means no limit." }, { name: "isDemo", label: "This is a sample listing", type: "checkbox" }, published],
  },
  testimonials: {
    table: table(t.testimonials), title: "Student stories", one: "story", nameField: "name", search: ["name"], intro: "Real stories replace the samples as soon as the first one is live.",
    columns: [["name", "Name"], ["destination", "Destination"], ["isDemo", "Sample"], ["published", "Live"]],
    fields: [{ name: "name", label: "Student name", type: "text", required: true }, { name: "destination", label: "Country", type: "text" }, { name: "university", label: "University", type: "text" }, { name: "course", label: "Course", type: "text" }, { ...long("quote", "Quote"), required: true }, long("story", "Longer story"), { name: "photoUrl", label: "Photo", type: "image" }, { name: "videoUrl", label: "YouTube link", type: "url" }, { name: "permissionOnFile", label: "We hold the student's written permission", type: "checkbox", help: "Required before a real story can go live." }, { name: "isDemo", label: "This is a sample", type: "checkbox" }, order, published],
  },
};

const settingText = (name: string, label: string, help?: string): Field => ({ name, label, type: "text", help });
export const settingGroups: Record<string, { title: string; intro: string; fields: Field[] }> = {
  company: { title: "Contact details", intro: "Used in the header, footer, contact page and search listings.", fields: [settingText("addressLine", "Address"), settingText("city", "City"), settingText("postcode", "PIN code"), settingText("region", "State"), settingText("phone", "Main phone"), settingText("secondPhone", "Second phone"), { name: "secondPhoneConfirmed", label: "Second phone is an authorised company number. Show it.", type: "checkbox" }, settingText("whatsapp", "WhatsApp number"), { name: "whatsappConfirmed", label: "WhatsApp number is authorised. Show it and the chat button.", type: "checkbox" }, settingText("email", "Email"), long("hours", "Opening hours"), settingText("mapQuery", "Google Maps search text"), { name: "instagram", label: "Instagram link", type: "url" }, { name: "facebook", label: "Facebook link", type: "url" }, { name: "linkedin", label: "LinkedIn link", type: "url" }, { name: "youtube", label: "YouTube link", type: "url" }] },
  home: { title: "Home page", intro: "The main message and an optional notice above the menu.", fields: [{ ...long("headline", "Headline"), required: true }, long("subline", "Supporting text"), settingText("announcement", "Notice bar", "Empty hides it."), settingText("announcementLink", "Notice link", "A page on this site, such as /events")] },
  founder: { title: "Founder", intro: "Appears on the About page once you tick the last box.", fields: [settingText("name", "Name"), settingText("title", "Title"), { name: "photoUrl", label: "Photograph", type: "image" }, long("biography", "Biography"), long("background", "Professional background"), long("message", "Message to students"), { name: "published", label: "Show the founder profile", type: "checkbox" }] },
  popup: { title: "Consultation invitation", intro: "The invitation appears at most once in 30 days for each visitor.", fields: [{ name: "delayed", label: "Offer it after a delay", type: "checkbox" }, { name: "delaySeconds", label: "Delay in seconds (30 or more)", type: "number" }, { name: "exitIntent", label: "Offer it when a desktop visitor is about to leave", type: "checkbox" }] },
  legal: { title: "Legal pages", intro: "Tick only after a qualified Indian lawyer has approved the documents. This removes the draft notice and lets search engines list the pages.", fields: [settingText("grievanceContact", "Privacy complaints contact", "Name, role, email and phone."), { name: "effectiveDate", label: "Effective date", type: "date" }, { name: "reviewed", label: "A lawyer has approved all six documents", type: "checkbox" }] },
};
