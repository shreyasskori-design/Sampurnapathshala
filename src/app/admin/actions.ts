"use server";
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { db, errorCode, t, transaction } from "@/db";
import { parseForm, publishingRules, type Errors } from "@/lib/admin/parse";
import { resources, settingGroups } from "@/lib/admin/resources";
import { audit, can, createSession, destroySession, endSessions, requireUser, type Role } from "@/lib/auth";
import { mailProvider, processOutbox } from "@/lib/email";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password";
import { clientIp, logError, rateLimit } from "@/lib/security";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/site";

export type FormState = { ok?: boolean; message?: string; errors?: Errors } | null;
const id = (form: FormData, name = "id") => z.coerce.number().int().positive().parse(form.get(name));
const text = (form: FormData, name: string, max = 5000) => String(form.get(name) ?? "").trim().slice(0, max);
let decoy: Promise<string> | undefined;

/* ---------- Sign in and accounts ---------- */
export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 300);
  const [byIp, byEmail] = await Promise.all([rateLimit("login-ip", clientIp(await headers()), 30, 900), rateLimit("login-email", email, 8, 900)]);
  if (!byIp || !byEmail) return { message: "Too many attempts. Please wait 15 minutes and try again." };
  const [user] = await db.select().from(t.users).where(eq(t.users.email, email));
  // Unknown addresses take the same time as known ones.
  const valid = await verifyPassword(password, user?.passwordHash ?? (await (decoy ??= hashPassword(randomBytes(16).toString("hex")))));
  if (!user || !valid || !user.active) {
    await audit(user?.id ?? null, "Sign-in refused", email);
    return { message: "That email and password do not match an active account." };
  }
  await db.update(t.users).set({ lastLoginAt: new Date() }).where(eq(t.users.id, user.id));
  await createSession(user.id);
  await audit(user.id, "Signed in");
  redirect(user.mustChangePassword ? "/admin/account?first=1" : "/admin");
}
export async function signOut() {
  await destroySession();
  redirect("/admin/login");
}
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser(undefined, true);
  if (!(await rateLimit("password", String(me.id), 10, 900))) return { message: "Too many attempts. Please wait 15 minutes." };
  const next = String(form.get("next") ?? "");
  const [row] = await db.select({ hash: t.users.passwordHash }).from(t.users).where(eq(t.users.id, me.id));
  if (!(await verifyPassword(String(form.get("current") ?? ""), row.hash))) return { errors: { current: "This is not your current password" } };
  const problem = passwordProblem(next);
  if (problem) return { errors: { next: problem } };
  if (next !== form.get("again")) return { errors: { again: "The two passwords differ" } };
  if (next === form.get("current")) return { errors: { next: "Choose a new password" } };
  await db.update(t.users).set({ passwordHash: await hashPassword(next), mustChangePassword: false }).where(eq(t.users.id, me.id));
  await endSessions(me.id, true);
  await audit(me.id, "Changed own password");
  refresh(); // clears the temporary password notice
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

const roleSchema = z.enum(t.roles);
export async function saveUser(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("users");
  const role = roleSchema.parse(form.get("role")) as Role;
  if (form.get("id")) {
    const target = id(form);
    if (target === me.id) return { message: "Another owner must change your own role or access." };
    const active = form.get("active") === "on";
    await db.update(t.users).set({ role, active }).where(eq(t.users.id, target));
    await endSessions(target);
    await audit(me.id, `Set role ${role}, ${active ? "active" : "blocked"}`, `user ${target}`);
    refresh();
  return { ok: true, message: "Saved. They will need to sign in again." };
  }
  const email = z.email().safeParse(text(form, "email", 200).toLowerCase());
  const name = text(form, "name", 100);
  if (!email.success || !name) return { errors: { ...(email.success ? {} : { email: "Enter a valid email" }), ...(name ? {} : { name: "Enter a name" }) } };
  const password = randomBytes(12).toString("base64url");
  const [added] = await db.insert(t.users).ignore().values({ email: email.data, name, role, passwordHash: await hashPassword(password) });
  if (!added.affectedRows) return { errors: { email: "This person already has an account" } };
  await audit(me.id, `Added ${role}`, email.data);
  refresh();
  return { ok: true, message: `Account ready. Temporary password, shown once: ${password}` };
}
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("users");
  const target = id(form);
  if (target === me.id) return { message: "Use My account to change your own password." };
  const password = randomBytes(12).toString("base64url");
  await db.update(t.users).set({ passwordHash: await hashPassword(password), mustChangePassword: true }).where(eq(t.users.id, target));
  await endSessions(target);
  await audit(me.id, "Reset password", `user ${target}`);
  return { ok: true, message: `Temporary password, shown once: ${password}` };
}

/* ---------- Leads ---------- */
export async function updateEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const enquiryId = id(form);
  const status = text(form, "status") as EnquiryStatus;
  if (!(status in enquiryStatuses)) return { message: "Choose a status." };
  const followUpOn = /^\d{4}-\d{2}-\d{2}$/.test(text(form, "followUpOn")) ? text(form, "followUpOn") : null;
  const assignedTo = form.get("assignedTo") ? id(form, "assignedTo") : null;
  const found = await transaction(async (tx) => {
    const [before] = await tx.select({ status: t.enquiries.status }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId)).for("update");
    if (!before) return false;
    await tx.update(t.enquiries).set({ status, followUpOn, assignedTo, updatedAt: new Date() }).where(eq(t.enquiries.id, enquiryId));
    if (before.status !== status) await tx.insert(t.enquiryNotes).values({ enquiryId, userId: me.id, kind: "status", body: `${enquiryStatuses[before.status]} → ${enquiryStatuses[status]}` });
    return true;
  });
  refresh();
  return found ? { ok: true, message: "Saved" } : { message: "This enquiry no longer exists." };
}
export async function addNote(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const body = text(form, "body", 4000);
  if (!body) return { message: "Write something first." };
  await db.insert(t.enquiryNotes).values({ enquiryId: id(form), userId: me.id, body });
  refresh();
  return { ok: true, message: "Note added" };
}
export async function addAppointment(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads");
  const enquiryId = id(form);
  const startsAt = new Date(`${text(form, "startsAt")}:00+05:30`);
  if (Number.isNaN(startsAt.getTime())) return { message: "Choose a date and time." };
  if (startsAt < new Date()) return { message: "Choose a time in the future." };
  const mode = z.enum(["phone", "video", "office"]).parse(form.get("mode"));
  const counsellorId = form.get("counsellorId") ? id(form, "counsellorId") : me.id;
  await transaction(async (tx) => {
    await tx.insert(t.appointments).values({ enquiryId, counsellorId, startsAt, mode, details: text(form, "details", 500) });
    const [e] = await tx.select({ status: t.enquiries.status }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId)).for("update");
    if (e.status === "new" || e.status === "contacted") {
      await tx.update(t.enquiries).set({ status: "counselling_scheduled", updatedAt: new Date() }).where(eq(t.enquiries.id, enquiryId));
      await tx.insert(t.enquiryNotes).values({ enquiryId, userId: me.id, kind: "status", body: `${enquiryStatuses[e.status]} → ${enquiryStatuses.counselling_scheduled}` });
    }
  });
  refresh();
  return { ok: true, message: "Consultation scheduled" };
}
export async function setAppointmentStatus(form: FormData) {
  await requireUser("leads");
  await db.update(t.appointments).set({ status: z.enum(["scheduled", "completed", "cancelled", "missed"]).parse(form.get("status")) }).where(eq(t.appointments.id, id(form)));
  redirect(text(form, "back").startsWith("/admin/") ? text(form, "back") : "/admin/calendar");
}
/** Permanent erasure, for example after a request under the data protection law. */
export async function eraseEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("leads.export");
  const enquiryId = id(form);
  const [row] = await db.select({ reference: t.enquiries.reference }).from(t.enquiries).where(eq(t.enquiries.id, enquiryId));
  if (!row) return { message: "This enquiry no longer exists." };
  if (text(form, "confirm").toUpperCase() !== row.reference) return { message: `Type ${row.reference} to confirm.` };
  await transaction(async (tx) => {
    await tx.delete(t.emailOutbox).where(eq(t.emailOutbox.dedupeKey, `lead-${enquiryId}`));
    await tx.delete(t.emailOutbox).where(eq(t.emailOutbox.dedupeKey, `ack-${enquiryId}`));
    await tx.delete(t.enquiries).where(eq(t.enquiries.id, enquiryId));
  });
  await audit(me.id, "Erased enquiry", row.reference);
  redirect("/admin/enquiries?erased=1");
}

/* ---------- Content ---------- */
export async function saveRecord(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("content");
  const key = text(form, "resource");
  const resource = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!resource) return { message: "Unknown content type." };
  if (resource.locked && (!can(me.role, "site") || !form.get("id"))) return { message: "Only an owner or admin can change this page." };
  const { values, errors } = parseForm(resource.fields, form);
  Object.assign(errors, publishingRules(key, values));
  if (key === "universities" && !can(me.role, "site")) {
    const existing = form.get("id") ? (await db.select({ r: t.universities.relationship }).from(t.universities).where(eq(t.universities.id, id(form))))[0]?.r : "guidance";
    if (values.relationship !== existing && (values.relationship === "partner" || existing === "partner")) errors.relationship = "Only an owner or admin can change partner status";
  }
  if (Object.keys(errors).length) return { errors, message: "Nothing was saved. Please check the marked fields." };
  // Numbers left empty fall back to the column default when the column needs a value.
  if (values.sortOrder === null) values.sortOrder = 100;
  if (key === "articles") { if (values.published && !values.publishedAt) values.publishedAt = new Date(); }
  if (key !== "programmes") values.updatedAt = new Date();
  const table = resource.table as unknown as typeof t.courses;
  let savedId: number;
  try {
    if (form.get("id")) {
      savedId = id(form);
      await db.update(table).set(values as never).where(eq(table.id, savedId));
    } else [{ id: savedId }] = await db.insert(table).values(values as never).$returningId();
  } catch (error) {
    const cause = errorCode(error);
    if (cause === "ER_DUP_ENTRY") return { errors: { slug: "Another entry already uses this address name" }, message: "Nothing was saved." };
    if (cause === "ER_DATA_TOO_LONG") return { message: "Nothing was saved. One of the short fields has too much text in it." };
    if (cause === "ER_NO_REFERENCED_ROW_2") return { message: "Nothing was saved. The linked country or university no longer exists." };
    await logError(`save-${key}`, error);
    return { message: "Nothing was saved because of a server problem. Please try again." };
  }
  await audit(me.id, `Saved ${resource.one}`, String(values[resource.nameField]));
  updateTag("content");
  if (!form.get("id")) redirect(`/admin/content/${key}/${savedId}?saved=1`);
  return { ok: true, message: "Saved. The website shows the change now." };
}
export async function deleteRecord(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("content");
  const key = text(form, "resource");
  if (!Object.hasOwn(resources, key)) return { message: "Unknown content type." };
  if (resources[key].locked) return { message: "This page cannot be deleted." };
  if (key === "events" && !can(me.role, "site")) return { message: "Deleting an event also deletes its registrations. Ask an owner or admin." };
  const table = resources[key].table as unknown as typeof t.courses;
  try {
    await db.delete(table).where(eq(table.id, id(form)));
  } catch (error) {
    if ((errorCode(error) ?? "").startsWith("ER_ROW_IS_REFERENCED")) return { message: "Universities still use this destination. Move or delete them first, or untick “Show on the website”." };
    throw error;
  }
  await audit(me.id, `Deleted ${resources[key].one}`, text(form, "label", 200));
  updateTag("content");
  redirect(`/admin/content/${key}?deleted=1`);
}
export async function uploadImage(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("content");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { message: "Choose an image." };
  if (file.size > 5 * 1024 * 1024) return { message: "Choose an image under 5 MB." };
  try {
    // Re-encoding drops location data and anything hidden in the file.
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    await db.insert(t.media).values({ filename: file.name.slice(0, 200), mime: "image/webp", width: info.width, height: info.height, data, alt: text(form, "alt", 300) });
  } catch {
    return { message: "This file could not be read as a photo. Use JPG, PNG or WebP." };
  }
  await audit(me.id, "Uploaded image", file.name);
  refresh();
  return { ok: true, message: "Uploaded. You can now choose it on any content page." };
}
export async function deleteImage(form: FormData) {
  const me = await requireUser("content");
  const imageId = z.uuid().parse(form.get("id"));
  await db.delete(t.media).where(eq(t.media.id, imageId));
  await audit(me.id, "Deleted image", imageId);
  redirect("/admin/media");
}

/* ---------- Site ---------- */
export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser("site");
  const key = text(form, "group");
  if (!Object.hasOwn(settingGroups, key)) return { message: "Unknown settings." };
  const { values, errors } = parseForm(settingGroups[key].fields, form);
  if (key === "founder" && values.published && (!values.name || !values.biography)) errors.published = "Add a name and biography first";
  if (Object.keys(errors).length) return { errors, message: "Nothing was saved. Please check the marked fields." };
  for (const f of settingGroups[key].fields) if (values[f.name] === null) values[f.name] = f.type === "number" ? 60 : "";
  await db.insert(t.settings).values({ key, value: values }).onDuplicateKeyUpdate({ set: { value: values, updatedAt: new Date() } });
  await audit(me.id, "Changed settings", key);
  updateTag("content");
  return { ok: true, message: "Saved. The website shows the change now." };
}
export async function removeSubscriber(form: FormData) {
  const me = await requireUser("leads.export");
  await db.delete(t.subscribers).where(eq(t.subscribers.id, id(form)));
  await audit(me.id, "Erased subscriber", `subscriber ${id(form)}`);
  redirect("/admin/subscribers");
}
export async function sendQueuedEmail(): Promise<FormState> {
  await requireUser("system");
  if (!mailProvider()) return { message: "No email provider is connected yet. Messages stay in the queue." };
  await db.update(t.emailOutbox).set({ status: "queued", attempts: 0, nextAttemptAt: new Date() }).where(eq(t.emailOutbox.status, "failed"));
  const result = await processOutbox(50);
  refresh();
  return { ok: true, message: `${result.sent} sent, ${result.failed} failed` };
}
