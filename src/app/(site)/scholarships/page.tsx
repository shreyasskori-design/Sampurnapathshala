import Link from "next/link";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ScholarshipItem } from "@/components/site/cards";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listCountries, listScholarships } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/scholarships", "Study abroad scholarships for Indian students", "Scholarships open to Indian students, with provider, value, level, deadline and the official link for each. Plus how to plan funding and loans.");
const crumbs = [{ name: "Scholarships", href: "/scholarships" }];

export default async function Scholarships({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  const [{ country }, all, countries] = await Promise.all([searchParams, listScholarships(), listCountries()]);
  const withAwards = countries.filter((c) => all.some((s) => s.countrySlug === c.slug));
  const chosen = withAwards.find((c) => c.slug === country);
  const list = chosen ? all.filter((s) => s.countrySlug === chosen.slug) : all;
  return (
    <>
      <PageHero title="Scholarships and funding" crumbs={crumbs} lead="Awards that Indian students can apply for, each with its official page. Selection is competitive and the provider decides. We help you apply well and on time." />
      <div className="wrap py-14">
        {withAwards.length > 0 && <nav aria-label="Country" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2">{[{ slug: "", name: "All countries" }, ...withAwards].map((c) => <Link key={c.slug} scroll={false} href={c.slug ? `/scholarships?country=${c.slug}` : "/scholarships"} aria-current={(chosen?.slug ?? "") === c.slug ? "true" : undefined} className="btn btn-sm shrink-0 border-[1.5px] border-line aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white">{c.name}</Link>)}</nav>}
        {list.length ? <><h2 className="sr-only">Scholarships</h2><ul className="mt-6 border-t">{list.map((s) => <ScholarshipItem key={s.id} s={s} />)}</ul></> : <p className="py-8 text-lg">We are checking each award against its official page before listing it. Ask us below about funding for your course.</p>}
      </div>
      <section className="section bg-ivory"><div className="wrap grid gap-12 lg:grid-cols-3">
        {[["Look for these first", "Government awards, university merit awards and subject bursaries. Many universities consider you automatically when you apply. Others need a separate form with an earlier date."], ["Education loans", "Lenders look at the course, the university, a co-applicant and sometimes collateral. Compare interest, processing fee and the repayment holiday. You sign directly with the lender. We do not lend money."], ["Be wary of", "Anyone who asks for a fee to release a scholarship, or who promises one. Genuine awards are applied for through the provider's own page."]].map(([t, d]) => <div key={t}><h2 className="h-sub">{t}</h2><p className="mt-3 text-slate">{d}</p></div>)}
      </div></section>
      <section className="section wrap grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20"><div><h2 className="h-section">Ask about funding</h2><p className="lead mt-4">Tell us your course, level and marks. We will point you to awards worth your time.</p></div><EnquiryForm kind="scholarship" subject="Scholarships and funding" /></section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
