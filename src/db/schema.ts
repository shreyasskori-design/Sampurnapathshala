import { sql } from "drizzle-orm";
import {
  boolean, customType, date, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });
const now = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();

/* ---------- Shared content shapes ---------- */
export type Source = { label: string; url: string; checkedOn?: string | null };
export type Faq = { q: string; a: string };
export type TimelineStep = { when: string; what: string };

/* ---------- Access ---------- */
export const roleEnum = pgEnum("role", ["owner", "admin", "counsellor", "editor"]);

export const users = pgTable("users", {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  name: text().notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum().notNull().default("counsellor"),
  active: boolean().notNull().default(true),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: now("created_at"),
});

export const sessions = pgTable("sessions", {
  // SHA-256 of the cookie token, so a leaked table cannot be replayed.
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: now("created_at"),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const auditLog = pgTable("audit_log", {
  id: serial().primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text().notNull(),
  target: text().notNull().default(""),
  createdAt: now("created_at"),
});

export const errorLog = pgTable("error_log", {
  id: serial().primaryKey(),
  scope: text().notNull(),
  message: text().notNull(),
  createdAt: now("created_at"),
});

export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull().default(1),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

/* ---------- Catalogue ---------- */
export const countries = pgTable("countries", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  capital: text().notNull().default(""),
  currency: text().notNull().default(""),
  summary: text().notNull().default(""),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  whyStudy: jsonb("why_study").$type<string[]>().notNull().default([]),
  educationSystem: text("education_system").notNull().default(""),
  popularCourses: jsonb("popular_courses").$type<string[]>().notNull().default([]),
  admissionRequirements: text("admission_requirements").notNull().default(""),
  englishRequirements: text("english_requirements").notNull().default(""),
  tuition: text().notNull().default(""),
  livingCosts: text("living_costs").notNull().default(""),
  scholarships: text().notNull().default(""),
  visa: text().notNull().default(""),
  postStudyWork: text("post_study_work").notNull().default(""),
  timeline: jsonb().$type<TimelineStep[]>().notNull().default([]),
  faqs: jsonb().$type<Faq[]>().notNull().default([]),
  sources: jsonb().$type<Source[]>().notNull().default([]),
  checkedOn: date("checked_on"),
  sortOrder: integer("sort_order").notNull().default(100),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

export const relationshipEnum = pgEnum("relationship", ["partner", "guidance", "discussion"]);

export const universities = pgTable("universities", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  countryId: integer("country_id").notNull().references(() => countries.id, { onDelete: "restrict" }),
  city: text().notNull().default(""),
  website: text().notNull().default(""),
  relationship: relationshipEnum().notNull().default("guidance"),
  // Both are required before a university can be shown as an official partner.
  partnerVerifiedOn: date("partner_verified_on"),
  partnerEvidence: text("partner_evidence").notNull().default(""),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  overview: text().notNull().default(""),
  levels: text().array().notNull().default(sql`'{}'`),
  areas: text().array().notNull().default(sql`'{}'`),
  intakes: text().array().notNull().default(sql`'{}'`),
  tuitionMin: integer("tuition_min"),
  tuitionMax: integer("tuition_max"),
  currency: text().notNull().default(""),
  tuitionNote: text("tuition_note").notNull().default(""),
  entryRequirements: text("entry_requirements").notNull().default(""),
  englishRequirements: text("english_requirements").notNull().default(""),
  deadlines: text().notNull().default(""),
  scholarships: text().notNull().default(""),
  sources: jsonb().$type<Source[]>().notNull().default([]),
  checkedOn: date("checked_on"),
  featured: boolean().notNull().default(false),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
}, (t) => [index("universities_country_idx").on(t.countryId), index("universities_areas_idx").using("gin", t.areas)]);

export const programmes = pgTable("programmes", {
  id: serial().primaryKey(),
  universityId: integer("university_id").notNull().references(() => universities.id, { onDelete: "cascade" }),
  title: text().notNull(),
  area: text().notNull(),
  level: text().notNull(),
  duration: text().notNull().default(""),
  url: text().notNull().default(""),
}, (t) => [index("programmes_university_idx").on(t.universityId), index("programmes_area_idx").on(t.area)]);

export const courses = pgTable("courses", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  summary: text().notNull().default(""),
  overview: text().notNull().default(""),
  levels: text().array().notNull().default(sql`'{}'`),
  specialisations: jsonb().$type<string[]>().notNull().default([]),
  entryProfile: text("entry_profile").notNull().default(""),
  careers: jsonb().$type<string[]>().notNull().default([]),
  goodToKnow: text("good_to_know").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(100),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

export const scholarships = pgTable("scholarships", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  provider: text().notNull().default(""),
  countryId: integer("country_id").references(() => countries.id, { onDelete: "set null" }),
  level: text().notNull().default(""),
  amount: text().notNull().default(""),
  deadline: text().notNull().default(""),
  eligibility: text().notNull().default(""),
  url: text().notNull().default(""),
  checkedOn: date("checked_on"),
  published: boolean().notNull().default(true),
  updatedAt: now("updated_at"),
});

/* ---------- Editorial ---------- */
export const articles = pgTable("articles", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  category: text().notNull(),
  excerpt: text().notNull().default(""),
  body: text().notNull().default(""),
  imageUrl: text("image_url"),
  imageCredit: text("image_credit"),
  author: text().notNull().default("Sampurna Pathshala"),
  sources: jsonb().$type<Source[]>().notNull().default([]),
  published: boolean().notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  updatedAt: now("updated_at"),
});

export const events = pgTable("events", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  kind: text().notNull(),
  summary: text().notNull().default(""),
  body: text().notNull().default(""),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  mode: text().notNull().default("online"),
  location: text().notNull().default(""),
  // Emailed to registrants only, never shown on the public page.
  meetingUrl: text("meeting_url").notNull().default(""),
  capacity: integer(),
  isDemo: boolean("is_demo").notNull().default(false),
  published: boolean().notNull().default(false),
  updatedAt: now("updated_at"),
});

export const eventRegistrations = pgTable("event_registrations", {
  id: serial().primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull(),
  city: text().notNull().default(""),
  attended: boolean().notNull().default(false),
  consentText: text("consent_text").notNull(),
  createdAt: now("created_at"),
}, (t) => [uniqueIndex("event_registrations_unique").on(t.eventId, t.email)]);

export const testimonials = pgTable("testimonials", {
  id: serial().primaryKey(),
  name: text().notNull(),
  destination: text().notNull().default(""),
  university: text().notNull().default(""),
  course: text().notNull().default(""),
  quote: text().notNull(),
  story: text().notNull().default(""),
  photoUrl: text("photo_url"),
  videoUrl: text("video_url").notNull().default(""),
  // A real testimonial can only be published once permission is recorded.
  permissionOnFile: boolean("permission_on_file").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(100),
  published: boolean().notNull().default(false),
  updatedAt: now("updated_at"),
});

/* ---------- Leads ---------- */
export const enquiryStatusEnum = pgEnum("enquiry_status", [
  "new", "contacted", "counselling_scheduled", "profile_evaluated", "university_shortlisted",
  "application_initiated", "offer_received", "visa_process", "enrolled", "closed",
]);

export const enquiries = pgTable("enquiries", {
  id: serial().primaryKey(),
  reference: text().notNull().unique(),
  // Set by the browser once per form, so a retry never creates a second lead.
  submissionId: uuid("submission_id").notNull().unique(),
  kind: text().notNull(),
  status: enquiryStatusEnum().notNull().default("new"),
  name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull(),
  whatsapp: text().notNull().default(""),
  city: text().notNull().default(""),
  qualification: text().notNull().default(""),
  score: text().notNull().default(""),
  destination: text().notNull().default(""),
  course: text().notNull().default(""),
  degree: text().notNull().default(""),
  intake: text().notNull().default(""),
  englishTest: text("english_test").notNull().default(""),
  workExperience: text("work_experience").notNull().default(""),
  budget: text().notNull().default(""),
  preferredDate: date("preferred_date"),
  message: text().notNull().default(""),
  subject: text().notNull().default(""),
  sourcePath: text("source_path").notNull().default(""),
  utm: jsonb().$type<Record<string, string>>().notNull().default({}),
  consentText: text("consent_text").notNull(),
  consentAt: now("consent_at"),
  // False when the visitor left after the contact step of the consultation form.
  complete: boolean().notNull().default(true),
  marketingConsent: boolean("marketing_consent").notNull().default(false),
  assignedTo: integer("assigned_to").references(() => users.id, { onDelete: "set null" }),
  followUpOn: date("follow_up_on"),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [index("enquiries_status_idx").on(t.status), index("enquiries_created_idx").on(t.createdAt), index("enquiries_email_idx").on(t.email)]);

export const enquiryNotes = pgTable("enquiry_notes", {
  id: serial().primaryKey(),
  enquiryId: integer("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  kind: text().notNull().default("note"),
  body: text().notNull(),
  createdAt: now("created_at"),
}, (t) => [index("enquiry_notes_enquiry_idx").on(t.enquiryId)]);

export const appointments = pgTable("appointments", {
  id: serial().primaryKey(),
  enquiryId: integer("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
  counsellorId: integer("counsellor_id").references(() => users.id, { onDelete: "set null" }),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  mode: text().notNull().default("phone"),
  details: text().notNull().default(""),
  status: text().notNull().default("scheduled"),
  createdAt: now("created_at"),
}, (t) => [index("appointments_starts_idx").on(t.startsAt)]);

/* ---------- Newsletter and email ---------- */
export const subscribers = pgTable("subscribers", {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  name: text().notNull(),
  country: text().notNull().default(""),
  status: text().notNull().default("pending"),
  token: text().notNull().unique(),
  consentText: text("consent_text").notNull(),
  createdAt: now("created_at"),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
});

export const emailOutbox = pgTable("email_outbox", {
  id: serial().primaryKey(),
  // Lets a later step of the same form replace a message that has not gone out yet.
  dedupeKey: text("dedupe_key").unique(),
  recipient: text().notNull(),
  replyTo: text("reply_to"),
  subject: text().notNull(),
  html: text().notNull(),
  text: text().notNull(),
  status: text().notNull().default("queued"),
  attempts: integer().notNull().default(0),
  lastError: text("last_error"),
  nextAttemptAt: now("next_attempt_at"),
  createdAt: now("created_at"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
}, (t) => [index("email_outbox_due_idx").on(t.status, t.nextAttemptAt)]);

/* ---------- Site ---------- */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().$type<unknown>().notNull(),
  updatedAt: now("updated_at"),
});

export const media = pgTable("media", {
  id: uuid().primaryKey().defaultRandom(),
  filename: text().notNull(),
  mime: text().notNull(),
  width: integer().notNull(),
  height: integer().notNull(),
  alt: text().notNull().default(""),
  data: bytea().notNull(),
  createdAt: now("created_at"),
});

export const pageViews = pgTable("page_views", {
  day: date().notNull(),
  path: text().notNull(),
  views: integer().notNull().default(1),
}, (t) => [primaryKey({ columns: [t.day, t.path] })]);
