import Link from "next/link";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { JsonLd, PageHero } from "@/components/ui/bits";
import type { BengaluruPage } from "@/content/bengaluru-pages";
import { breadcrumbLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { formatDate, fullAddress, telHref } from "@/lib/site";
import { ConsultButton } from "./consult";
import { Faqs, Sources } from "./parts";

/** One country, for students near the Bengaluru office or, with `allIndia`, anywhere in India. */
export async function BengaluruCountry({ page }: { page: BengaluruPage }) {
  const { company } = await getSettings();
  const destination = page.country === "united-kingdom" ? "United Kingdom" : page.name;
  const crumbs = [
    ...(page.allIndia ? [{ name: "Destinations", href: "/destinations" }, { name: page.name, href: `/destinations/${page.country}` }] : [{ name: "Study abroad consultants in Bangalore", href: "/study-abroad-consultants-bangalore" }]),
    { name: page.title, href: page.path },
  ];
  return (
    <>
      <PageHero title={page.title} crumbs={crumbs} lead={page.lead}>
        <div className="flex flex-wrap gap-3"><ConsultButton destination={destination} /><a href={telHref(company.phone)} className="btn btn-line bg-white">Call {company.phone}</a></div>
        <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-4">{page.facts.map((f) => <div key={f.label}><dt className="text-[.95rem] text-slate">{f.label}</dt><dd className="font-semibold">{f.value}</dd></div>)}</dl>
        <p className="mt-6 w-fit text-[.95rem] text-slate">Checked against official sources on {formatDate(page.checkedOn)}. <a href="#sources" className="font-semibold text-blue underline underline-offset-2">See them</a></p>
      </PageHero>
      <section className="section wrap grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-24">
        <div className="prose [&>h2:first-child]:mt-0"><h2>{page.first.title}</h2>{page.first.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        <div><h2 className="h-sub">{page.allIndia ? "Keep these ready for the first meeting" : "Bring these to the first meeting"}</h2><ul className="mt-5 border-t">{page.bring.map((b) => <li key={b} className="border-b py-3">{b}</li>)}</ul></div>
      </section>
      {page.nextStart && <section className="wrap pb-16 lg:pb-24">
        <h2 className="h-section">{page.nextStart.title}</h2>
        {page.nextStart.paragraphs.map((p) => <p key={p} className="mt-4 max-w-[68ch] text-slate">{p}</p>)}
        <ul className="mt-8 grid gap-x-16 md:grid-cols-2">{page.nextStart.rows.map((r) => <li key={r.university} className="border-t py-5"><h3 className="h-sub">{r.university}</h3>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1"><dt className="text-slate">Apply by</dt><dd className="font-semibold">{r.apply}</dd>{r.conditions && <><dt className="text-slate">Meet conditions by</dt><dd className="font-semibold">{r.conditions}</dd></>}</dl><p className="mt-3 font-semibold">{r.start}</p></li>)}</ul>
      </section>}
      <section className="bg-sky py-16 lg:py-24"><div className="wrap">
        <h2 className="h-section max-w-[24ch]">The order we work in</h2>
        <ol className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2 lg:grid-cols-3">{page.steps.map((s, i) => <li key={s.title}><h3 className="h-sub">{i + 1}. {s.title}</h3><p className="mt-2 text-slate">{s.text}</p></li>)}</ol>
      </div></section>
      <section className="section wrap grid gap-12 lg:grid-cols-2 lg:gap-24">
        <div><h2 className="h-section">{page.allIndia ? "What you do from India" : "What you can do in Bengaluru"}</h2><dl className="mt-7 space-y-6">{page.local.map((l) => <div key={l.title} className="border-l-[3px] border-leaf pl-5"><dt className="font-semibold">{l.title}</dt><dd className="mt-1 text-slate">{l.text}</dd></div>)}</dl></div>
        <div><h2 className="h-sub">{page.allIndia ? "Meet us online or in Bengaluru" : "Visit us"}</h2>{page.allIndia && <p className="mt-3 text-slate">We help students from every part of India. Book a free consultation, and tell us if you would like to meet online.</p>}<p className="mt-3 text-slate">{fullAddress(company)}.{company.hours && ` Open ${company.hours}.`} Please call before you come, so that a counsellor is free.</p>
          <h2 className="h-sub mt-10">{page.allIndia ? "Read before we talk" : "Read before you come"}</h2><ul className="mt-5 border-t">{page.guides.map((g) => <li key={g.href} className="border-b"><Link href={g.href} className="block py-3 font-semibold hover:text-blue">{g.label}</Link></li>)}</ul></div>
      </section>
      <section className="wrap max-w-5xl pb-20"><h2 className="h-section mb-7">Questions about studying in {page.name}</h2><Faqs items={page.faqs} /></section>
      <section className="bg-sky py-16 lg:py-24"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-24"><h2 className="h-section">Ask us about {page.name}</h2><EnquiryForm kind="country" destination={destination} subject={page.title} /></div></section>
      <div id="sources" className="wrap py-16"><Sources items={page.sources.map((s) => ({ ...s, checkedOn: page.checkedOn }))} checkedOn={page.checkedOn} /><p className="mt-5 max-w-[68ch] text-slate">This is general information, not visa advice. Rules change, so check the official page before you apply.</p></div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
