import { ConsultationForm } from "@/components/forms/consultation-form";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listCountries } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/consultation", "Book a free study abroad consultation", "Free consultation for students across India, by phone, video or at our Bengaluru office. Tell us your marks, preferred country, course and budget in three short steps.");
const crumbs = [{ name: "Free consultation", href: "/consultation" }];

export default async function Consultation() {
  const countries = await listCountries();
  return (
    <>
      <PageHero title="Book a free consultation" crumbs={crumbs} lead="For students anywhere in India, by phone, by video or at our Bengaluru office. Three short steps. Only your contact details are required. The rest helps us prepare." />
      <div className="wrap grid gap-14 py-14 lg:grid-cols-[1.5fr_1fr] lg:gap-24 lg:py-20">
        <ConsultationForm destinations={countries.map((c) => c.name)} />
        <aside><h2 className="h-sub">What happens next</h2><ol className="mt-5 space-y-5 border-l-[3px] border-leaf pl-6 text-slate"><li><strong className="block font-semibold text-navy">We read your details</strong>A counsellor looks at your profile before contacting you.</li><li><strong className="block font-semibold text-navy">We talk</strong>By phone, video or at our office. Parents are welcome.</li><li><strong className="block font-semibold text-navy">You leave with a direction</strong>Suitable countries, rough costs and the next deadline.</li></ol></aside>
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
