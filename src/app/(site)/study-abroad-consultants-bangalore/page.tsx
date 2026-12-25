import Link from "next/link";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ConsultButton } from "@/components/site/consult";
import { Faqs } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listCountries } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { fullAddress, telHref } from "@/lib/site";

export const metadata = pageMeta("/study-abroad-consultants-bangalore", "Study abroad consultants in Bangalore", "Overseas education counselling in Vidyaranyapura, North Bengaluru: university shortlisting, applications, scholarships, visa documents and departure support.");
const crumbs = [{ name: "Study abroad consultants in Bangalore", href: "/study-abroad-consultants-bangalore" }];

export default async function Bangalore() {
  const [{ company }, countries] = await Promise.all([getSettings(), listCountries()]);
  const faqs = [
    { q: "Where is your office?", a: `We are at ${fullAddress(company)}. Please call before you visit so that a counsellor is free.` },
    { q: "Do I have to live in Bangalore?", a: "No. Students from other cities can talk to us by phone or video, and send documents online." },
    { q: "Is the first consultation free?", a: "Yes. If any later service has a fee, we tell you in writing before you agree to it." },
    { q: "Can you guarantee a visa or an admission?", a: "No, and nobody honestly can. Universities decide admissions and governments decide visas. We help you prepare a complete and truthful application." },
    { q: "When should I start?", a: "Around 12 months before your course begins is comfortable. Less time can still work for some countries, with fewer choices." },
  ];
  return (
    <>
      <PageHero title="Study abroad consultants in Bangalore" crumbs={crumbs} lead="We counsel students and families from our office in Canara Bank Layout, near Vidyaranyapura in North Bengaluru, and online across India."><div className="flex flex-wrap gap-3"><ConsultButton /><a href={telHref(company.phone)} className="btn btn-line bg-white">Call {company.phone}</a></div></PageHero>
      <section className="section wrap grid gap-12 lg:grid-cols-2 lg:gap-24">
        <div className="prose"><h2>Overseas education counselling, close to home</h2><p>Bengaluru has no shortage of advice about studying abroad. What is harder to find is someone who will look at your marks, your budget and your plans together, and tell you plainly which routes make sense.</p><p>That is our starting point. We help with <Link href="/journey">every stage</Link>: choosing a country and course, shortlisting <Link href="/universities">universities</Link>, preparing applications, finding <Link href="/scholarships">scholarships</Link>, arranging education loans, visa documents, accommodation and flights, and settling in after you land. See <Link href="/services">all fifteen services</Link>.</p></div>
        <div><h2 className="h-sub">Countries we guide students to</h2><ul className="mt-5 grid grid-cols-2 gap-x-8 border-t">{countries.map((c) => <li key={c.slug} className="border-b"><Link href={`/destinations/${c.slug}`} className="block py-3 font-semibold hover:text-blue">{c.name}</Link></li>)}</ul></div>
      </section>
      <section className="wrap max-w-5xl pb-20"><h2 className="h-section mb-7">Questions students in Bangalore ask</h2><Faqs items={faqs} /></section>
      <section className="bg-sky py-16 lg:py-24"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-24"><h2 className="h-section">Ask a counsellor in Bengaluru</h2><EnquiryForm kind="general" subject="Bangalore page" /></div></section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
