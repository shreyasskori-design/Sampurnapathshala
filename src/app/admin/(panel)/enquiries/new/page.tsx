import Link from "next/link";
import { createLead } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { intakes, qualifications } from "@/components/forms/options";
import { requireUser } from "@/lib/auth";
import { channels } from "@/lib/pipeline";
import { listCountries } from "@/lib/queries";

const label = "block font-semibold", field = "field mt-1.5 font-normal";
export default async function NewLead() {
  await requireUser("leads");
  const countries = await listCountries();
  const choices = (list: readonly string[]) => <><option value="">Not known</option>{list.map((x) => <option key={x}>{x}</option>)}</>;
  return (
    <Page title="Add a lead" intro="For students who call, send a WhatsApp message, visit the office or meet us at an event.">
      <Card className="max-w-3xl"><ActionForm action={createLead} button="Add this lead">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Student&apos;s name<input name="name" required maxLength={100} autoComplete="off" className={field} /></label>
          <label className={label}>Mobile number<input name="phone" type="tel" required autoComplete="off" className={field} /></label>
          <label className={label}>Where they heard of us<select name="channel" required defaultValue="" className={field}><option value="" disabled>Choose</option>{Object.entries(channels).filter(([k]) => k !== "direct").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className={label}>Email, if given<input name="email" type="email" autoComplete="off" className={field} /></label>
          <label className={label}>Destination<select name="destination" className={field}>{choices(countries.map((c) => c.name))}</select></label>
          <label className={label}>Intake<select name="intake" className={field}>{choices(intakes())}</select></label>
          <label className={label}>Course or subject<input name="course" maxLength={160} className={field} /></label>
          <label className={label}>Qualification<select name="qualification" className={field}>{choices(qualifications)}</select></label>
          <label className={label}>City<input name="city" maxLength={80} className={field} /></label>
        </div>
        <label className={label}>What they asked<textarea name="message" rows={3} maxLength={2000} className={field} /></label>
        <label className="flex items-start gap-3"><input type="checkbox" name="consent" required className="mt-1 size-5 accent-blue" /><span>This person asked us to contact them about studying abroad. If the student is under 18, a parent or guardian agreed.</span></label>
        <label className="flex items-start gap-3"><input type="checkbox" name="again" className="mt-1 size-5 accent-blue" /><span>Add this lead even if the number is already saved.</span></label>
      </ActionForm></Card>
      <Link href="/admin/enquiries" className="link mt-8 inline-block font-semibold text-blue">Back to enquiries</Link>
    </Page>
  );
}
