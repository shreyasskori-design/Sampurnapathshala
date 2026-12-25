import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import Link from "next/link";
import { setAppointmentStatus } from "@/app/admin/actions";
import { Page, Table } from "@/components/admin/bits";
import { db, t } from "@/db";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/site";

export default async function Calendar() {
  await requireUser("leads");
  const query = () => db.select({ a: t.appointments, name: t.enquiries.name, phone: t.enquiries.phone, by: t.users.name }).from(t.appointments).innerJoin(t.enquiries, eq(t.enquiries.id, t.appointments.enquiryId)).leftJoin(t.users, eq(t.users.id, t.appointments.counsellorId));
  const today = sql`date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'`;
  const [upcoming, past] = await Promise.all([query().where(gte(t.appointments.startsAt, today)).orderBy(t.appointments.startsAt).limit(200), query().where(and(lt(t.appointments.startsAt, today))).orderBy(desc(t.appointments.startsAt)).limit(50)]);
  const rows = (list: typeof upcoming) => list.map(({ a, name, phone, by }) => <tr key={a.id}><td className="whitespace-nowrap font-semibold">{formatDateTime(a.startsAt)}</td><td><Link href={`/admin/enquiries/${a.enquiryId}`} className="font-semibold text-blue hover:underline">{name}</Link><span className="block text-sm text-slate">{phone}</span></td><td className="capitalize">{a.mode}</td><td>{by ?? "Not assigned"}</td><td className="capitalize">{a.status}{a.status === "scheduled" && <form action={setAppointmentStatus} className="mt-1 flex gap-3"><input type="hidden" name="id" value={a.id} />{["completed", "missed", "cancelled"].map((s) => <button key={s} name="status" value={s} className="text-sm font-semibold capitalize text-blue underline">{s}</button>)}</form>}</td></tr>);
  const head = ["When", "Student", "How", "Counsellor", "Status"];
  return <Page title="Consultations" intro="Schedule a consultation from a student's enquiry page."><Table head={head} empty="No upcoming consultations.">{rows(upcoming)}</Table>{past.length > 0 && <><h2 className="mb-4 mt-12 text-2xl">Earlier</h2><Table head={head} empty="">{rows(past)}</Table></>}</Page>;
}
