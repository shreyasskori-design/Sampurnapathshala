import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addAppointment, addNote, eraseEnquiry, setAppointmentStatus, updateEnquiry } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { enquiryKinds, enquiryStatuses, formatDate, formatDateTime, telHref, waHref } from "@/lib/site";

export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser("leads");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) notFound();
  const [[e], notes, meetings, team] = await Promise.all([
    db.select().from(t.enquiries).where(eq(t.enquiries.id, id)),
    db.select({ n: t.enquiryNotes, by: t.users.name }).from(t.enquiryNotes).leftJoin(t.users, eq(t.users.id, t.enquiryNotes.userId)).where(eq(t.enquiryNotes.enquiryId, id)).orderBy(desc(t.enquiryNotes.createdAt)),
    db.select({ a: t.appointments, by: t.users.name }).from(t.appointments).leftJoin(t.users, eq(t.users.id, t.appointments.counsellorId)).where(eq(t.appointments.enquiryId, id)).orderBy(desc(t.appointments.startsAt)),
    db.select({ id: t.users.id, name: t.users.name }).from(t.users).where(eq(t.users.active, true)).orderBy(asc(t.users.name)),
  ]);
  if (!e) notFound();
  const facts: [string, string][] = [["City", e.city], ["Qualification", e.qualification], ["Percentage or CGPA", e.score], ["Destination", e.destination], ["Course", e.course], ["Degree", e.degree], ["Intake", e.intake], ["English test", e.englishTest], ["Work experience", e.workExperience], ["Budget", e.budget], ["Preferred date", formatDate(e.preferredDate)], ["Asked about", e.subject], ["Sent from", e.sourcePath], ["Came from", Object.entries(e.utm).map(([k, v]) => `${k.replace("utm_", "").replaceAll("_", " ")}: ${v}`).join(", ")]];
  const people = team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>);
  return (
    <Page title={e.name} intro={`${enquiryKinds[e.kind as keyof typeof enquiryKinds]}, ${e.reference}, received ${formatDateTime(e.createdAt)}`} actions={<><a href={telHref(e.phone)} className="btn btn-primary btn-sm">Call {e.phone}</a><a href={waHref(e.whatsapp || e.phone, `Hello ${e.name.split(" ")[0]}, this is Sampurna Pathshala about your enquiry ${e.reference}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">WhatsApp</a><a href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.reference}`)}`} className="btn btn-line btn-sm">Email</a></>}>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card title="Details">
            {!e.complete && <p className="mb-4 rounded-md bg-[#fbf6ea] px-4 py-2.5">This person stopped after the contact step. They gave consent to be contacted.</p>}
            <dl className="grid gap-x-8 sm:grid-cols-2"><div className="border-b py-2.5"><dt className="text-sm text-slate">Email</dt><dd className="break-all">{e.email}</dd></div>{facts.map(([k, v]) => v && <div key={k} className="border-b py-2.5"><dt className="text-sm text-slate">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl>
            {e.message && <div className="mt-5"><p className="text-sm text-slate">Message</p><p className="mt-1 whitespace-pre-wrap break-words">{e.message}</p></div>}
            <details className="mt-5 text-[.95rem] text-slate"><summary>Consent given {formatDateTime(e.consentAt)}</summary><p className="mt-2">{e.consentText}</p><p className="mt-2">Marketing emails: {e.marketingConsent ? "agreed" : "not agreed"}</p></details>
          </Card>
          <Card title="Notes and history">
            <ActionForm key={notes.length} action={addNote} button="Add note" hidden={{ id }}><textarea name="body" required rows={3} aria-label="New note" placeholder="What was discussed, and what happens next?" className="field" /></ActionForm>
            <ol className="mt-6 space-y-5 border-l-[3px] border-line pl-5">{notes.map(({ n, by }) => <li key={n.id}><p className="text-sm text-slate">{by ?? "Former user"}, {formatDateTime(n.createdAt)}</p><p className={`whitespace-pre-wrap break-words ${n.kind === "status" ? "font-semibold" : ""}`}>{n.body}</p></li>)}<li><p className="text-sm text-slate">{formatDateTime(e.createdAt)}</p><p className="font-semibold">Enquiry received</p></li></ol>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Progress"><ActionForm key={`p${meetings.length}`} action={updateEnquiry} button="Save progress" hidden={{ id }}>
            <label className="block font-semibold">Status<select name="status" defaultValue={e.status} className="field mt-1.5 font-normal">{Object.entries(enquiryStatuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="block font-semibold">Counsellor<select name="assignedTo" defaultValue={e.assignedTo ?? ""} className="field mt-1.5 font-normal"><option value="">Not assigned</option>{people}</select></label>
            <label className="block font-semibold">Follow up on<input name="followUpOn" type="date" defaultValue={e.followUpOn ?? ""} className="field mt-1.5 font-normal" /></label>
          </ActionForm></Card>
          <Card title="Consultations">
            {meetings.length > 0 && <ul className="mb-6">{meetings.map(({ a, by }) => <li key={a.id} className="border-b py-3"><p className="font-semibold">{formatDateTime(a.startsAt)}</p><p className="text-slate">{[a.mode, by, a.status].filter(Boolean).join(", ")}</p>{a.details && <p className="break-words">{a.details}</p>}{a.status === "scheduled" && <form action={setAppointmentStatus} className="mt-2 flex flex-wrap gap-2"><input type="hidden" name="id" value={a.id} /><input type="hidden" name="back" value={`/admin/enquiries/${id}`} />{["completed", "missed", "cancelled"].map((s) => <button key={s} name="status" value={s} className="text-sm font-semibold capitalize text-blue underline">{s}</button>)}</form>}</li>)}</ul>}
            <ActionForm key={`a${meetings.length}`} action={addAppointment} button="Schedule consultation" hidden={{ id }}>
              <label className="block font-semibold">Date and time (IST)<input name="startsAt" type="datetime-local" required className="field mt-1.5 font-normal" /></label>
              <label className="block font-semibold">How<select name="mode" className="field mt-1.5 font-normal"><option value="phone">Phone</option><option value="video">Video</option><option value="office">At the office</option></select></label>
              <label className="block font-semibold">Counsellor<select name="counsellorId" defaultValue={e.assignedTo ?? me.id} className="field mt-1.5 font-normal">{people}</select></label>
              <label className="block font-semibold">Details<input name="details" placeholder="Video link or topic" className="field mt-1.5 font-normal" /></label>
            </ActionForm>
          </Card>
          {can(me.role, "leads.export") && <Card title="Erase"><p className="mb-4 text-slate">Permanently removes this person&apos;s details, notes and consultations. Use it when someone asks for erasure.</p><ActionForm action={eraseEnquiry} button="Erase permanently" tone="border-[1.5px] border-danger text-danger" hidden={{ id }}><label className="block font-semibold">Type {e.reference} to confirm<input name="confirm" autoComplete="off" className="field mt-1.5 font-normal" /></label></ActionForm></Card>}
        </div>
      </div>
      <Link href="/admin/enquiries" className="link mt-8 inline-block font-semibold text-blue">Back to enquiries</Link>
    </Page>
  );
}
