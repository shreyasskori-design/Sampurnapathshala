import { asc, desc, eq } from "drizzle-orm";
import { db, t } from "@/db";
import { csvCell } from "@/lib/admin/csv";
import { audit, can, currentUser } from "@/lib/auth";
import { channels, likelihoods, lostReasons } from "@/lib/pipeline";
import { leadKinds, enquiryStatuses, formatDateTime } from "@/lib/site";
import { leadWhere, type LeadFilters } from "../../(panel)/enquiries/query";

export async function GET(request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const me = await currentUser();
  if (!me || me.mustChangePassword || !can(me.role, "leads.export")) return new Response("Not allowed", { status: 403 });
  const { kind } = await params;
  const query = Object.fromEntries(new URL(request.url).searchParams);
  let head: string[], rows: unknown[][];
  if (kind === "enquiries") {
    head = ["Reference", "Received", "Type", "Status", "Name", "Mobile", "WhatsApp", "Email", "City", "Qualification", "Score", "Destination", "Course", "Degree", "Intake", "English test", "Experience", "Budget", "Preferred date", "Asked about", "Message", "Counsellor", "Follow up", "Form finished", "Marketing consent", "Page", "Source", "Likelihood", "Signed up on", "Travelled on", "Expected INR", "Received INR", "Reason lost"];
    rows = (await db.select({ e: t.enquiries, by: t.users.name }).from(t.enquiries).leftJoin(t.users, eq(t.users.id, t.enquiries.assignedTo)).where(leadWhere(query as LeadFilters)).orderBy(desc(t.enquiries.createdAt)))
      .map(({ e, by }) => [e.reference, formatDateTime(e.createdAt), leadKinds[e.kind as keyof typeof leadKinds], enquiryStatuses[e.status], e.name, e.phone, e.whatsapp, e.email, e.city, e.qualification, e.score, e.destination, e.course, e.degree, e.intake, e.englishTest, e.workExperience, e.budget, e.preferredDate, e.subject, e.message, by, e.followUpOn, e.complete ? "Yes" : "No", e.marketingConsent ? "Yes" : "No", e.sourcePath, channels[e.channel as keyof typeof channels] ?? e.channel, likelihoods[e.likelihood as keyof typeof likelihoods], e.signedUpOn, e.travelledOn, e.expectedInr, e.receivedInr, lostReasons[e.lostReason as keyof typeof lostReasons]]);
  } else if (kind === "subscribers") {
    head = ["Name", "Email", "Interest", "Confirmed"];
    rows = (await db.select().from(t.subscribers).where(eq(t.subscribers.status, "active")).orderBy(asc(t.subscribers.email))).map((s) => [s.name, s.email, s.country, formatDateTime(s.confirmedAt)]);
  } else if (kind === "registrations" && /^\d{1,9}$/.test(query.event ?? "")) {
    head = ["Name", "Email", "Mobile", "City", "Registered"];
    rows = (await db.select().from(t.eventRegistrations).where(eq(t.eventRegistrations.eventId, Number(query.event))).orderBy(asc(t.eventRegistrations.name))).map((r) => [r.name, r.email, r.phone, r.city, formatDateTime(r.createdAt)]);
  } else return new Response("Not found", { status: 404 });
  await audit(me.id, "Exported CSV", `${kind}, ${rows.length} rows`);
  const csv = `\uFEFF${[head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n")}`;
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${kind}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
