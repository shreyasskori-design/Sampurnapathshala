import { and, eq, gte, ilike, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { t } from "@/db";
import { enquiryKinds, enquiryStatuses, type EnquiryStatus } from "@/lib/site";

export type LeadFilters = Partial<Record<"q" | "status" | "kind" | "from" | "to" | "assigned" | "page", string>>;
const day = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00+05:30`) : null);

/** Shared by the list and the CSV export, so both always show the same people. */
export function leadWhere(f: LeadFilters): SQL | undefined {
  const parts: (SQL | undefined)[] = [];
  if (f.q) {
    const like = `%${f.q.slice(0, 80).replace(/[\\%_]/g, "\\$&")}%`;
    const digits = f.q.replace(/\D/g, "");
    parts.push(or(ilike(t.enquiries.name, like), ilike(t.enquiries.email, like), ilike(t.enquiries.reference, like), ilike(t.enquiries.city, like), ilike(t.enquiries.destination, like), ilike(t.enquiries.course, like), digits.length >= 4 ? ilike(t.enquiries.phone, `%${digits}%`) : undefined));
  }
  if (f.status && f.status in enquiryStatuses) parts.push(eq(t.enquiries.status, f.status as EnquiryStatus));
  if (f.kind && f.kind in enquiryKinds) parts.push(eq(t.enquiries.kind, f.kind));
  if (f.assigned === "none") parts.push(isNull(t.enquiries.assignedTo));
  else if (f.assigned && /^\d{1,9}$/.test(f.assigned)) parts.push(eq(t.enquiries.assignedTo, Number(f.assigned)));
  const from = day(f.from), to = day(f.to);
  if (from) parts.push(gte(t.enquiries.createdAt, from));
  if (to) parts.push(lt(t.enquiries.createdAt, sql`${to.toISOString()}::timestamptz + interval '1 day'`));
  return and(...parts);
}
