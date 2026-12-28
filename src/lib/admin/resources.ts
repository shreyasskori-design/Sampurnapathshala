import type { MySqlTable } from "drizzle-orm/mysql-core";
import { t } from "@/db";
import { areas, articleCategories, eventKinds, levels, months, relationships, serviceDelivery, serviceStages } from "@/lib/site";

type Common = { name: string; label: string; help?: string; required?: boolean; wide?: boolean };
export type Field = Common & (
  | { type: "text" | "textarea" | "markdown" | "number" | "checkbox" | "date" | "datetime" | "image" | "lines" | "url" | "link" }
  | { type: "select" | "multi"; options: Record<string, string> }
  | { type: "reference"; to: "countries" | "universities" }
  | { type: "rows"; columns: { key: string; label: string; type?: "date" | "url"; long?: boolean }[] }
);
export type Resource = {
  table: MySqlTable & Record<"id", never>; title: string; one: string; intro: string; nameField: string; columns: [field: string, label: string][];
  publicPath?: string; /** Entries can be edited by owners and admins, not added or deleted. */ locked?: boolean; fields: Field[]; search: string[];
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
    table: table(t.programmes), title: "Programmes", one: "programme", nameField: "title", search: ["title"], intro: "Individual courses offered by a university. A course you add or edit here stays as you leave it when the lists are checked again.",
    columns: [["title", "Programme"], ["level", "Level"], ["area", "Subject"]],
    fields: [{ name: "title", label: "Programme name", type: "text", required: true }, { name: "universityId", label: "University", type: "reference", to: "universities", required: true }, { name: "area", label: "Subject", type: "select", options: { ...areas }, required: true }, { name: "level", label: "Level", type: "select", options: { ...levels }, required: true }, { name: "duration", label: "Length", type: "text" }, { name: "intakes", label: "Start months", type: "multi", options: same(months), wide: true }, { name: "tuition", label: "Tuition fee for international students", type: "text", help: "With its year, for example £18,500 (2027/28)." }, { name: "url", label: "Programme page", type: "url" }],
  },
  countries: {
    table: table(t.countries), title: "Destinations", one: "destination", nameField: "name", publicPath: "/destinations", search: ["name"], intro: "One page per country. Visa and work facts need an official source and a date.",
    columns: [["name", "Name"], ["checkedOn", "Checked"], ["published", "Live"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, slug, { name: "capital", label: "Capital", type: "text" }, { name: "currency", label: "Currency code", type: "text" }, long("summary", "Summary"), { name: "whyStudy", label: "Reasons to study here", type: "lines", wide: true, help: "One per line." }, long("educationSystem", "Education system"), { name: "popularCourses", label: "Popular courses", type: "lines", wide: true, help: "One per line. Names that match a subject become links." }, long("admissionRequirements", "Admission requirements"), long("englishRequirements", "English requirements"), long("tuition", "Tuition fees"), long("livingCosts", "Living costs"), long("scholarships", "Scholarships"), long("visa", "Student visa", "Use only official government pages, and list them under Sources."), long("postStudyWork", "Work after study"),
      { name: "timeline", label: "Timeline", type: "rows", wide: true, columns: [{ key: "when", label: "When" }, { key: "what", label: "What happens" }] }, { name: "faqs", label: "Questions", type: "rows", wide: true, columns: [{ key: "q", label: "Question" }, { key: "a", label: "Answer", long: true }] }, ...image, sources, checkedOn, order, published],
  },
  courses: {
    table: table(t.courses), title: "Subjects", one: "subject", nameField: "name", publicPath: "/courses", search: ["name"], intro: "Subject landing pages. The address name must match a subject code for university lists to appear.",
    columns: [["name", "Name"], ["sortOrder", "Order"], ["published", "Live"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, slug, long("summary", "Summary"), long("overview", "What you study"), { name: "levels", label: "Levels", type: "multi", options: { ...levels }, wide: true }, { name: "specialisations", label: "Specialisations", type: "lines", wide: true, help: "One per line." }, long("entryProfile", "Who it suits"), { name: "careers", label: "Careers", type: "lines", wide: true, help: "One per line." }, long("goodToKnow", "Before you commit"), order, published],
  },
  services: {
    table: table(t.services), title: "Services", one: "service", nameField: "name", search: ["name"], intro: "What the company does for students, on the Services page and the home page.",
    columns: [["name", "Name"], ["stage", "Stage"], ["delivery", "Provided by"], ["published", "Live"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true, wide: true }, slug, { name: "stage", label: "Stage", type: "select", options: Object.fromEntries(Object.entries(serviceStages).map(([k, v]) => [k, v.name])), required: true }, { name: "delivery", label: "Provided by", type: "select", options: { ...serviceDelivery }, required: true }, order, { ...long("summary", "Short summary"), required: true }, long("body", "What is included", "Start a line with - to make a list."), published],
  },
  banners: {
    table: table(t.banners), title: "Banners", one: "banner", nameField: "title", search: ["title"], intro: "A notice is one line above the menu on every page. A promotion is a panel on the home page. Dates are optional, and each one appears and disappears by itself.",
    columns: [["title", "Title"], ["placement", "Type"], ["startsAt", "From"], ["endsAt", "Until"], ["published", "Live"]],
    fields: [{ name: "title", label: "Text or heading", type: "text", required: true, wide: true }, { name: "placement", label: "Type", type: "select", options: { notice: "Notice above the menu", promo: "Promotion on the home page" }, required: true }, order, long("body", "More text", "Promotions only."), { name: "linkUrl", label: "Link", type: "link", help: "A page such as /scholarships, or a full https:// address." }, { name: "linkLabel", label: "Link text", type: "text" }, { name: "imageUrl", label: "Image", type: "image", help: "Promotions only. Upload in Media, then choose it here." }, { name: "startsAt", label: "Show from (IST)", type: "datetime", help: "Empty means now." }, { name: "endsAt", label: "Show until (IST)", type: "datetime", help: "Empty means no end." }, published],
  },
  legal: {
    table: table(t.legalPages), title: "Legal pages", one: "legal page", nameField: "title", search: ["title"], locked: true, intro: "Drafts for a qualified Indian lawyer. Only an owner or admin can change them.",
    columns: [["title", "Title"], ["reviewed", "Approved by a lawyer"]],
    fields: [{ name: "title", label: "Title", type: "text", required: true, wide: true }, long("intro", "Short introduction"), { name: "body", label: "Text", type: "markdown", wide: true, required: true, help: "Points in [square brackets] are still open." }, { name: "reviewed", label: "A qualified lawyer has approved this page", type: "checkbox", help: "Removes the draft notice and lets search engines list the page." }],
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
    fields: [{ name: "title", label: "Title", type: "text", required: true, wide: true }, slug, { name: "kind", label: "Type", type: "select", options: same(eventKinds), required: true }, long("summary", "Short summary"), { name: "body", label: "Details", type: "markdown", wide: true }, { name: "startsAt", label: "Starts (IST)", type: "datetime", required: true }, { name: "endsAt", label: "Ends (IST)", type: "datetime" }, { name: "mode", label: "Format", type: "select", options: { online: "Online", in_person: "In person" }, required: true }, { name: "location", label: "Address, if in person", type: "text" }, { name: "meetingUrl", label: "Joining link (private)", type: "url", help: "Sent to registered students only." }, { name: "capacity", label: "Places available", type: "number", help: "Empty means no limit." }, published],
  },
  testimonials: {
    table: table(t.testimonials), title: "Student stories", one: "story", nameField: "name", search: ["name"], intro: "The stories page and home page section appear once the first story is live.",
    columns: [["name", "Name"], ["destination", "Destination"], ["published", "Live"]],
    fields: [{ name: "name", label: "Student name", type: "text", required: true }, { name: "destination", label: "Country", type: "text" }, { name: "university", label: "University", type: "text" }, { name: "course", label: "Course", type: "text" }, { ...long("quote", "Quote"), required: true }, long("story", "Longer story"), { name: "photoUrl", label: "Photo", type: "image" }, { name: "videoUrl", label: "YouTube link", type: "url" }, { name: "permissionOnFile", label: "We hold the student's written permission", type: "checkbox", help: "Required before a story can go live." }, order, published],
  },
};

const pairs = (name: string, label: string): Field => ({ name, label, type: "rows", wide: true, columns: [{ key: "title", label: "Title" }, { key: "text", label: "Text", long: true }] });
const settingText = (name: string, label: string, help?: string): Field => ({ name, label, type: "text", help });
export const settingGroups: Record<string, { title: string; intro: string; fields: Field[] }> = {
  company: { title: "Contact details", intro: "Used in the header, footer, contact page and search listings.", fields: [settingText("addressLine", "Address"), settingText("city", "City"), settingText("postcode", "PIN code"), settingText("region", "State"), settingText("phone", "Main phone"), settingText("secondPhone", "Second phone", "Empty hides it."), settingText("whatsapp", "WhatsApp number", "Empty hides the chat buttons."), settingText("email", "Email"), long("hours", "Opening hours"), settingText("mapQuery", "Map location", "An address, or exact coordinates copied from Google Maps, such as 13.0762, 77.5575."), { name: "instagram", label: "Instagram link", type: "url" }, { name: "facebook", label: "Facebook link", type: "url" }, { name: "linkedin", label: "LinkedIn link", type: "url" }, { name: "youtube", label: "YouTube link", type: "url" }] },
  home: { title: "Home page", intro: "The main messages. For notices and promotions, use Banners.", fields: [{ ...long("headline", "Headline"), required: true }, long("subline", "Supporting text"), long("statement", "Large statement below the top"), long("statementNote", "Text beside it"), long("servicesHeading", "Services heading"), long("servicesText", "Services text"), pairs("reasons", "Why Sampurna Pathshala"), long("closingHeading", "Closing heading"), long("closingText", "Closing text")] },
  about: { title: "About page", intro: "The company's own words.", fields: [{ ...long("title", "Heading"), required: true }, long("intro", "Introduction"), long("vision", "Vision"), long("mission", "Mission"), long("philosophy", "Philosophy"), pairs("approach", "How we counsel students"), pairs("values", "Values"), { name: "commitments", label: "Commitments", type: "lines", wide: true, help: "One per line." }] },
  founder: { title: "Founder", intro: "Upload the photograph in Media, then choose it here. The About page has no founder section until you tick the last box.", fields: [settingText("name", "Name"), settingText("title", "Title"), { name: "photoUrl", label: "Photograph", type: "image" }, long("biography", "Biography"), long("background", "Professional background"), long("message", "Message to students"), { name: "published", label: "Show the founder profile", type: "checkbox" }] },
  popup: { title: "Consultation invitation", intro: "The invitation appears at most once in 30 days for each visitor.", fields: [{ name: "delayed", label: "Offer it after a delay", type: "checkbox" }, { name: "delaySeconds", label: "Delay in seconds (30 or more)", type: "number" }, { name: "exitIntent", label: "Offer it when a desktop visitor is about to leave", type: "checkbox" }] },
  targets: { title: "Student target", intro: "The Performance page compares real figures with these. Change them whenever the plan changes.", fields: [{ name: "goal", label: "Students to sign up", type: "number", required: true }, { name: "deadline", label: "By", type: "date", required: true }, { name: "sentGoal", label: "Students to have travelled", type: "number", required: true }, { name: "sentDeadline", label: "Travelled by", type: "date", required: true }, { name: "months", label: "Plan for each month", type: "rows", wide: true, help: "Month as 2027-01, then whole numbers.", columns: [{ key: "month", label: "Month" }, { key: "leads", label: "Leads" }, { key: "qualified", label: "Qualified" }, { key: "counselled", label: "Counselled" }, { key: "applied", label: "Applications" }, { key: "signups", label: "Sign-ups" }] }] },
  automation: { title: "Automatic email", intro: "Nothing is sent until company email is connected. The exact emails to students are in docs/LEAD_FOLLOW_UP.md.", fields: [{ name: "dailyReminder", label: "Each morning at 10, email our team the leads that need a follow-up", type: "checkbox" }, { name: "enquiryFollowUp", label: "Send two follow-ups to a student we have not reached yet", type: "checkbox", help: "Days 2 and 5 after the enquiry. They stop once the lead is marked as contacted." }, { name: "nurture", label: "Send four guidance emails to students who agreed to updates", type: "checkbox", help: "Days 7, 14, 21 and 28. Each one has an unsubscribe link. They stop at sign-up or when the lead is closed." }] },
  legal: { title: "Legal details", intro: "Used on every legal page. Edit the pages themselves, and record the lawyer's approval, under Legal pages.", fields: [settingText("grievanceContact", "Privacy complaints contact", "Name, role, email and phone."), { name: "effectiveDate", label: "Effective date", type: "date" }] },
};
