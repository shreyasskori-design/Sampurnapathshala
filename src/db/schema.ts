import { sql } from "drizzle-orm";
import {
  boolean, customType, date, datetime, index, int, mediumtext, mysqlEnum, mysqlTable, primaryKey, text as textColumn, uniqueIndex, varchar,
} from "drizzle-orm/mysql-core";

/*
 * Written for MySQL 8 and MariaDB 10.6 or newer, because the host may run either.
 * Times are stored in UTC. Text that is searched by equality or indexed is varchar; the rest is text.
 */
const mediumblob = customType<{ data: Buffer }>({ dataType: () => "mediumblob" });
/** MariaDB returns JSON columns as plain text, so this column does its own reading and writing on both servers. */
const jsonText = customType<{ data: unknown; driverData: string }>({
  dataType: () => "longtext",
  toDriver: (value) => JSON.stringify(value),
  fromDriver: (value) => (typeof value === "string" ? JSON.parse(value) : value),
});
const id = () => int().autoincrement().primaryKey();
const text = (name = "") => (name ? textColumn(name) : textColumn());
const list = <T>(name = "") => (name ? jsonText(name) : jsonText()).$type<T>().notNull().default(sql`('[]')`);
const time = (name: string) => datetime(name, { mode: "date", fsp: 3 });
const now = (name: string) => time(name).notNull().default(sql`(utc_timestamp(3))`);
const day = (name = "") => (name ? date(name, { mode: "string" }) : date({ mode: "string" }));

/* ---------- Shared content shapes ---------- */
export type Source = { label: string; url: string; checkedOn?: string | null };
export type Faq = { q: string; a: string };
export type TimelineStep = { when: string; what: string };

/* ---------- Access ---------- */
export const roles = ["owner", "admin", "counsellor", "editor"] as const;

export const users = mysqlTable("users", {
  id: id(),
  email: varchar({ length: 254 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: mysqlEnum(roles).notNull().default("counsellor"),
  active: boolean().notNull().default(true),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  lastLoginAt: time("last_login_at"),
  createdAt: now("created_at"),
});

export const sessions = mysqlTable("sessions", {
  // SHA-256 of the cookie token, so a leaked table cannot be replayed.
  tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: time("expires_at").notNull(),
  createdAt: now("created_at"),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const auditLog = mysqlTable("audit_log", {
  id: id(),
  userId: int("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text().notNull(),
  target: text().notNull().default(sql`('')`),
  createdAt: now("created_at"),
});

export const errorLog = mysqlTable("error_log", {
  id: id(),
  scope: text().notNull(),
  message: text().notNull(),
  createdAt: now("created_at"),
});

export const rateLimits = mysqlTable("rate_limits", {
  key: varchar({ length: 191 }).primaryKey(),
  count: int().notNull().default(1),
  resetAt: time("reset_at").notNull(),
});

export const serviceStages = ["plan", "apply", "fund", "visa", "travel"] as const;
export const serviceDelivery = ["own", "partners"] as const;
export const bannerPlacements = ["notice", "promo"] as const;

/* ---------- Catalogue ---------- */
export const countries = mysqlTable("countries", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  capital: text().notNull().default(sql`('')`),
  currency: varchar({ length: 20 }).notNull().default(""),
  summary: text().notNull().default(sql`('')`),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  whyStudy: list<string[]>("why_study"),
  educationSystem: text("education_system").notNull().default(sql`('')`),
  popularCourses: list<string[]>("popular_courses"),
  admissionRequirements: text("admission_requirements").notNull().default(sql`('')`),
  englishRequirements: text("english_requirements").notNull().default(sql`('')`),
  tuition: text().notNull().default(sql`('')`),
  livingCosts: text("living_costs").notNull().default(sql`('')`),
  scholarships: text().notNull().default(sql`('')`),
  visa: text().notNull().default(sql`('')`),
  postStudyWork: text("post_study_work").notNull().default(sql`('')`),
  timeline: list<TimelineStep[]>(),
  faqs: list<Faq[]>(),
  sources: list<Source[]>(),
  checkedOn: day("checked_on"),
  sortOrder: int("sort_order").notNull().default(100),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

export const relationships = ["partner", "guidance", "discussion"] as const;

export const universities = mysqlTable("universities", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  countryId: int("country_id").notNull().references(() => countries.id, { onDelete: "restrict" }),
  city: varchar({ length: 191 }).notNull().default(""),
  website: text().notNull().default(sql`('')`),
  relationship: mysqlEnum(relationships).notNull().default("guidance"),
  // Both are required before a university can be shown as an official partner.
  partnerVerifiedOn: day("partner_verified_on"),
  partnerEvidence: text("partner_evidence").notNull().default(sql`('')`),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  overview: text().notNull().default(sql`('')`),
  levels: list<string[]>(),
  areas: list<string[]>(),
  intakes: list<string[]>(),
  tuitionMin: int("tuition_min"),
  tuitionMax: int("tuition_max"),
  currency: varchar({ length: 20 }).notNull().default(""),
  tuitionNote: text("tuition_note").notNull().default(sql`('')`),
  entryRequirements: text("entry_requirements").notNull().default(sql`('')`),
  englishRequirements: text("english_requirements").notNull().default(sql`('')`),
  deadlines: text().notNull().default(sql`('')`),
  scholarships: text().notNull().default(sql`('')`),
  sources: list<Source[]>(),
  checkedOn: day("checked_on"),
  featured: boolean().notNull().default(false),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
}, (t) => [index("universities_country_idx").on(t.countryId)]);

export const programmes = mysqlTable("programmes", {
  id: id(),
  universityId: int("university_id").notNull().references(() => universities.id, { onDelete: "cascade" }),
  title: varchar({ length: 255 }).notNull(),
  area: varchar({ length: 60 }).notNull(),
  level: varchar({ length: 40 }).notNull(),
  duration: text().notNull().default(sql`('')`),
  url: text().notNull().default(sql`('')`),
  /** Start months, from the university's own page. Empty when it does not say. */
  intakes: list<string[]>(),
  /** The university's tuition fee for international students, with its year. */
  tuition: varchar({ length: 120 }).notNull().default(""),
  /** Set on rows loaded from src/content/programmes, which the next check replaces. Empty on rows written or edited by staff, which it leaves alone. */
  researchedOn: day("researched_on"),
}, (t) => [index("programmes_university_idx").on(t.universityId), index("programmes_area_idx").on(t.area)]);

export const courses = mysqlTable("courses", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  summary: text().notNull().default(sql`('')`),
  overview: text().notNull().default(sql`('')`),
  levels: list<string[]>(),
  specialisations: list<string[]>(),
  entryProfile: text("entry_profile").notNull().default(sql`('')`),
  careers: list<string[]>(),
  goodToKnow: text("good_to_know").notNull().default(sql`('')`),
  sortOrder: int("sort_order").notNull().default(100),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

export const scholarships = mysqlTable("scholarships", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  provider: text().notNull().default(sql`('')`),
  countryId: int("country_id").references(() => countries.id, { onDelete: "set null" }),
  level: text().notNull().default(sql`('')`),
  amount: text().notNull().default(sql`('')`),
  deadline: text().notNull().default(sql`('')`),
  eligibility: text().notNull().default(sql`('')`),
  url: text().notNull().default(sql`('')`),
  checkedOn: day("checked_on"),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

/* ---------- Editorial ---------- */
export const articles = mysqlTable("articles", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  title: varchar({ length: 255 }).notNull(),
  category: varchar({ length: 60 }).notNull(),
  excerpt: text().notNull().default(sql`('')`),
  body: mediumtext().notNull().default(sql`('')`),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  author: varchar({ length: 255 }).notNull().default("Sampurna Pathshala"),
  sources: list<Source[]>(),
  published: boolean().notNull().default(false),
  publishedAt: time("published_at"),
  updatedAt: now("updated_at"),
});

export const events = mysqlTable("events", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  title: varchar({ length: 255 }).notNull(),
  kind: varchar({ length: 60 }).notNull(),
  summary: text().notNull().default(sql`('')`),
  body: mediumtext().notNull().default(sql`('')`),
  startsAt: time("starts_at").notNull(),
  endsAt: time("ends_at"),
  mode: varchar({ length: 20 }).notNull().default("online"),
  location: text().notNull().default(sql`('')`),
  // Emailed to registrants only, never shown on the public page.
  meetingUrl: text("meeting_url").notNull().default(sql`('')`),
  capacity: int(),
  published: boolean().notNull().default(false),
  updatedAt: now("updated_at"),
});

export const eventRegistrations = mysqlTable("event_registrations", {
  id: id(),
  eventId: int("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 254 }).notNull(),
  phone: text().notNull(),
  city: varchar({ length: 191 }).notNull().default(""),
  attended: boolean().notNull().default(false),
  consentText: text("consent_text").notNull(),
  createdAt: now("created_at"),
}, (t) => [uniqueIndex("event_registrations_unique").on(t.eventId, t.email)]);

export const testimonials = mysqlTable("testimonials", {
  id: id(),
  name: varchar({ length: 255 }).notNull(),
  destination: text().notNull().default(sql`('')`),
  university: text().notNull().default(sql`('')`),
  course: text().notNull().default(sql`('')`),
  quote: text().notNull(),
  story: text().notNull().default(sql`('')`),
  photoUrl: text("photo_url"),
  videoUrl: text("video_url").notNull().default(sql`('')`),
  // A real testimonial can only be published once permission is recorded.
  permissionOnFile: boolean("permission_on_file").notNull().default(false),
  sortOrder: int("sort_order").notNull().default(100),
  published: boolean().notNull().default(false),
  updatedAt: now("updated_at"),
});

/** What the company does for students, shown on the services page and the home page. */
export const services = mysqlTable("services", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  stage: mysqlEnum(serviceStages).notNull().default("plan"),
  delivery: mysqlEnum(serviceDelivery).notNull().default("own"),
  summary: text().notNull().default(sql`('')`),
  body: mediumtext().notNull().default(sql`('')`),
  sortOrder: int("sort_order").notNull().default(100),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

/** Home page banners and promotions. Dates are optional and decide when each one shows. */
export const banners = mysqlTable("banners", {
  id: id(),
  title: varchar({ length: 255 }).notNull(),
  placement: mysqlEnum(bannerPlacements).notNull().default("promo"),
  body: text().notNull().default(sql`('')`),
  linkLabel: varchar("link_label", { length: 80 }).notNull().default(""),
  linkUrl: varchar("link_url", { length: 500 }).notNull().default(""),
  imageUrl: text("image_url"),
  startsAt: time("starts_at"),
  endsAt: time("ends_at"),
  sortOrder: int("sort_order").notNull().default(100),
  published: boolean().notNull().default(false),
  updatedAt: now("updated_at"),
});

/** Legal pages. Each one is marked as a draft until a lawyer's review is recorded. */
export const legalPages = mysqlTable("legal_pages", {
  id: id(),
  slug: varchar({ length: 191 }).notNull().unique(),
  title: varchar({ length: 255 }).notNull(),
  intro: text().notNull().default(sql`('')`),
  body: mediumtext().notNull().default(sql`('')`),
  reviewed: boolean().notNull().default(false),
  sortOrder: int("sort_order").notNull().default(100),
  updatedAt: now("updated_at"),
});

/* ---------- Leads ---------- */
export const enquiryStatusValues = [
  "new", "contact_attempted", "contacted", "qualified", "counselling_scheduled", "counselling_completed",
  "application_initiated", "application_submitted", "offer_received", "visa_process", "enrolled", "closed",
] as const;

export const enquiries = mysqlTable("enquiries", {
  id: id(),
  reference: varchar({ length: 20 }).notNull().unique(),
  // Set by the browser once per form, so a retry never creates a second lead.
  submissionId: varchar("submission_id", { length: 36 }).notNull().unique(),
  kind: varchar({ length: 60 }).notNull(),
  status: mysqlEnum(enquiryStatusValues).notNull().default("new"),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 254 }).notNull(),
  phone: text().notNull(),
  whatsapp: text().notNull().default(sql`('')`),
  city: varchar({ length: 191 }).notNull().default(""),
  qualification: text().notNull().default(sql`('')`),
  score: text().notNull().default(sql`('')`),
  destination: text().notNull().default(sql`('')`),
  course: text().notNull().default(sql`('')`),
  degree: text().notNull().default(sql`('')`),
  intake: text().notNull().default(sql`('')`),
  englishTest: text("english_test").notNull().default(sql`('')`),
  workExperience: text("work_experience").notNull().default(sql`('')`),
  budget: text().notNull().default(sql`('')`),
  preferredDate: day("preferred_date"),
  message: text().notNull().default(sql`('')`),
  subject: text().notNull().default(sql`('')`),
  sourcePath: text("source_path").notNull().default(sql`('')`),
  utm: jsonText().$type<Record<string, string>>().notNull().default(sql`('{}')`),
  consentText: text("consent_text").notNull(),
  consentAt: now("consent_at"),
  // False when the visitor left after the contact step of the consultation form.
  complete: boolean().notNull().default(true),
  marketingConsent: boolean("marketing_consent").notNull().default(false),
  assignedTo: int("assigned_to").references(() => users.id, { onDelete: "set null" }),
  followUpOn: day("follow_up_on"),
  channel: varchar({ length: 30 }).notNull().default("direct"),
  likelihood: varchar({ length: 10 }).notNull().default(""),
  lostReason: varchar("lost_reason", { length: 30 }).notNull().default(""),
  // The day the student agreed to use our services. This is what counts towards the company's target.
  signedUpOn: day("signed_up_on"),
  // The day they left to study abroad. Counted separately, because it comes months after signing up.
  travelledOn: day("travelled_on"),
  expectedInr: int("expected_inr"),
  receivedInr: int("received_inr"),
  // First time each stage was reached. See src/lib/pipeline.ts.
  attemptedAt: time("attempted_at"),
  contactedAt: time("contacted_at"),
  qualifiedAt: time("qualified_at"),
  counselledAt: time("counselled_at"),
  appliedAt: time("applied_at"),
  submittedAt: time("submitted_at"),
  offerAt: time("offer_at"),
  enrolledAt: time("enrolled_at"),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [index("enquiries_status_idx").on(t.status), index("enquiries_created_idx").on(t.createdAt), index("enquiries_email_idx").on(t.email), index("enquiries_follow_up_idx").on(t.followUpOn)]);

export const enquiryNotes = mysqlTable("enquiry_notes", {
  id: id(),
  enquiryId: int("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
  userId: int("user_id").references(() => users.id, { onDelete: "set null" }),
  kind: varchar({ length: 60 }).notNull().default("note"),
  body: mediumtext().notNull(),
  createdAt: now("created_at"),
}, (t) => [index("enquiry_notes_enquiry_idx").on(t.enquiryId)]);

export const appointments = mysqlTable("appointments", {
  id: id(),
  enquiryId: int("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
  counsellorId: int("counsellor_id").references(() => users.id, { onDelete: "set null" }),
  startsAt: time("starts_at").notNull(),
  mode: varchar({ length: 20 }).notNull().default("phone"),
  details: text().notNull().default(sql`('')`),
  status: varchar({ length: 20 }).notNull().default("scheduled"),
  createdAt: now("created_at"),
}, (t) => [index("appointments_starts_idx").on(t.startsAt)]);

/* ---------- Newsletter and email ---------- */
export const subscribers = mysqlTable("subscribers", {
  id: id(),
  email: varchar({ length: 254 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  country: text().notNull().default(sql`('')`),
  status: varchar({ length: 20 }).notNull().default("pending"),
  token: varchar({ length: 64 }).notNull().unique(),
  consentText: text("consent_text").notNull(),
  createdAt: now("created_at"),
  confirmedAt: time("confirmed_at"),
  unsubscribedAt: time("unsubscribed_at"),
});

export const emailOutbox = mysqlTable("email_outbox", {
  id: id(),
  // Lets a later step of the same form replace a message that has not gone out yet.
  dedupeKey: varchar("dedupe_key", { length: 100 }).unique(),
  recipient: text().notNull(),
  replyTo: text("reply_to"),
  subject: text().notNull(),
  html: mediumtext().notNull(),
  text: text().notNull(),
  status: varchar({ length: 20 }).notNull().default("queued"),
  attempts: int().notNull().default(0),
  lastError: text("last_error"),
  nextAttemptAt: now("next_attempt_at"),
  createdAt: now("created_at"),
  sentAt: time("sent_at"),
}, (t) => [index("email_outbox_due_idx").on(t.status, t.nextAttemptAt)]);

/* ---------- Staff phone alerts ---------- */
/** One row for each phone or browser on which a staff member switched alerts on. */
export const pushDevices = mysqlTable("push_devices", {
  // Random, and kept in a cookie on that device, so it can be switched off or replaced.
  id: varchar({ length: 43 }).primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  endpoint: text().notNull(),
  p256dh: varchar({ length: 120 }).notNull(),
  auth: varchar({ length: 60 }).notNull(),
  label: varchar({ length: 60 }).notNull().default(""),
  createdAt: now("created_at"),
}, (t) => [index("push_devices_user_idx").on(t.userId)]);

/** Remembers what has been announced, so that each alert goes out once. */
export const pushAlerts = mysqlTable("push_alerts", {
  key: varchar({ length: 60 }).primaryKey(),
  createdAt: now("created_at"),
});

/* ---------- Site ---------- */
export const settings = mysqlTable("settings", {
  key: varchar({ length: 191 }).primaryKey(),
  value: jsonText().notNull(),
  updatedAt: now("updated_at"),
});

/** Monthly numbers from other platforms, such as advertising spend and followers. */
export const monthlyFigures = mysqlTable("monthly_figures", {
  month: varchar({ length: 7 }).notNull(),
  metric: varchar({ length: 60 }).notNull(),
  value: int().notNull(),
}, (t) => [primaryKey({ columns: [t.month, t.metric] })]);

export const media = mysqlTable("media", {
  id: varchar({ length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  filename: text().notNull(),
  mime: varchar({ length: 60 }).notNull(),
  width: int().notNull(),
  height: int().notNull(),
  alt: text().notNull().default(sql`('')`),
  data: mediumblob().notNull(),
  createdAt: now("created_at"),
});

export const pageViews = mysqlTable("page_views", {
  day: day().notNull(),
  path: varchar({ length: 255 }).notNull(),
  views: int().notNull().default(1),
}, (t) => [primaryKey({ columns: [t.day, t.path] })]);
