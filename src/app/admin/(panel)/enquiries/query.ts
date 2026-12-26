import { and, eq, gte, like as matches, isNull, lt, lte, notInArray, or, type SQL } from "drizzle-orm";
import { like, t } from "@/db";
import { channels, closedStatuses } from "@/lib/pipeline";
import { enquiryStatuses, indianDay, leadKinds, type EnquiryStatus } from "@/lib/site";

export type LeadFilters = Partial<Record<"q" | "status" | "kind" | "from" | "to" | "assigned" | "channel" | "intake" | "due" | "page", string>>;
const day = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00+05:30`) : null);

/** Shared by the list and the CSV export, so both always show the same people. */
export function leadWhere(f: LeadFilters): SQL | undefined {
  const parts: (SQL | undefined)[] = [];
  if (f.q) {
    const text = like(f.q.slice(0, 80));
    const digits = f.q.replace(/\D/g, "");
    parts.push(or(matches(t.enquiries.name, text), matches(t.enquiries.email, text), matches(t.enquiries.reference, text), matches(t.enquiries.city, text), matches(t.enquiries.destination, text), matches(t.enquiries.course, text), digits.length >= 4 ? matches(t.enquiries.phone, `%${digits}%`) : undefined));
  }
  if (f.status && f.status in enquiryStatuses) parts.push(eq(t.enquiries.status, f.status as EnquiryStatus));
  if (f.kind && f.kind in leadKinds) parts.push(eq(t.enquiries.kind, f.kind));
  if (f.assigned === "none") parts.push(isNull(t.enquiries.assignedTo));
  else if (f.assigned && /^\d{1,9}$/.test(f.assigned)) parts.push(eq(t.enquiries.assignedTo, Number(f.assigned)));
  if (f.channel && Object.hasOwn(channels, f.channel)) parts.push(eq(t.enquiries.channel, f.channel));
  if (f.intake) parts.push(eq(t.enquiries.intake, f.intake.slice(0, 80)));
  if (f.due) parts.push(lte(t.enquiries.followUpOn, indianDay()), notInArray(t.enquiries.status, closedStatuses));
  const from = day(f.from), to = day(f.to);
  if (from) parts.push(gte(t.enquiries.createdAt, from));
  if (to) parts.push(lt(t.enquiries.createdAt, new Date(to.getTime() + 86_400_000)));
  return and(...parts);
}
