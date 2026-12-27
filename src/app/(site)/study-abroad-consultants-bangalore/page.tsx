import Link from "next/link";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ConsultButton } from "@/components/site/consult";
import { ArticleItem } from "@/components/site/cards";
import { Faqs } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { bengaluruPages } from "@/content/bengaluru-pages";
import { listArticles, listCountries, listServices } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { COUNTRY_LIST_MIN, fullAddress, serviceStages, shortName, telHref } from "@/lib/site";

export const metadata = pageMeta("/study-abroad-consultants-bangalore", "Study abroad consultants in Bangalore", "Study abroad consultants in Vidyaranyapura, North Bangalore. Free first consultation on countries, universities, scholarships, loans and student visas.");
const crumbs = [{ name: "Study abroad consultants in Bangalore", href: "/study-abroad-consultants-bangalore" }];

export default async function Bangalore() {
  const [{ company }, countries, services, articles] = await Promise.all([getSettings(), listCountries(), listServices(), listArticles()]);
  const lists = countries.filter((c) => c.universities >= COUNTRY_LIST_MIN);
  const universities = countries.reduce((n, c) => n + c.universities, 0);
  const faqs = [
    { q: "Where is your office?", a: `We are at ${fullAddress(company)}. Please call before you visit so that a counsellor is free.` },
    { q: "Do I have to live in Bangalore?", a: "No. Students from other cities can talk to us by phone or video, and send documents online." },
    ...(company.hours ? [{ q: "When are you open?", a: `Our hours are ${company.hours}. Call ${company.phone} to fix a time, so that a counsellor is free when you arrive.` }] : []),
    { q: "Can my parents come along?", a: "Please bring them. This is usually a family decision, and the money questions are easier with everyone in the room." },
    { q: "What do you charge students?", a: "Nothing. Our service is free for students, from the first consultation to your arrival. You pay only outside costs, such as tuition, application, test and visa fees, flights and rent, straight to the organisations that charge them." },
    { q: "Can you guarantee a visa or an admission?", a: "No, and nobody honestly can. Universities decide admissions and governments decide visas. We help you prepare a complete and truthful application." },
    { q: "When should I start?", a: "Around 12 months before your course begins is comfortable. Less time can still work for some countries, with fewer choices." },
  ];
  return (
    <>
      <PageHero title="Study abroad consultants in Bangalore" crumbs={crumbs} lead="We counsel students and families from our office in Canara Bank Layout, near Vidyaranyapura in North Bengaluru, and online across India."><div className="flex flex-wrap gap-3"><ConsultButton /><a href={telHref(company.phone)} className="btn btn-line bg-white">Call {company.phone}</a></div></PageHero>
      <section className="section wrap grid gap-12 lg:grid-cols-2 lg:gap-24">
        <div className="prose [&>h2:first-child]:mt-0"><h2>Overseas education counselling, close to home</h2><p>Bengaluru has no shortage of advice about studying abroad. What is harder to find is someone who will look at your marks, your budget and your plans together, and tell you plainly which routes make sense.</p><p>That is our starting point. We help with <Link href="/journey">every stage</Link>: choosing a country and course, shortlisting <Link href="/universities">universities</Link>, preparing applications, finding <Link href="/scholarships">scholarships</Link>, arranging education loans, visa documents, accommodation and flights, and settling in after you land. See <Link href="/services">all {services.length} services</Link>.</p>
          <h2>What happens in the first meeting</h2><ol><li>You tell us what you have studied, what you want to do next, and what your family can spend.</li><li>We read your marks and any gaps the way an admissions office is likely to, and say what is realistic.</li><li>We compare two or three countries on cost, course length, entry rules and work rules after study.</li><li>You leave with the next steps in order. There is no charge, and no need to decide that day.</li></ol>
          <h2>What to bring</h2><ul><li>Class 10 and 12 marksheets, and degree marksheets if you have them</li><li>Your CV, if you have worked</li><li>Any IELTS, PTE, TOEFL, GRE or GMAT score</li><li>Your passport, if you have one</li><li>A rough yearly budget, including any loan you are considering</li></ul></div>
        <div><h2 className="h-sub">Countries we guide students to</h2><ul className="mt-5 grid grid-cols-2 gap-x-8 border-t">{countries.map((c) => <li key={c.slug} className="border-b"><Link href={`/destinations/${c.slug}`} className="block py-3 font-semibold hover:text-blue">{c.name}</Link></li>)}</ul>
          <h2 className="h-sub mt-10">Already have a country in mind?</h2><ul className="mt-5 border-t">{bengaluruPages.map((p) => <li key={p.path} className="border-b"><Link href={p.path} className="block py-3 font-semibold hover:text-blue">{p.title}</Link></li>)}</ul></div>
      </section>
      <section className="bg-sky py-16 lg:py-24"><div className="wrap">
        <h2 className="h-section max-w-[24ch]">What our Bangalore team can do for you</h2>
        <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2 lg:grid-cols-3">{Object.entries(serviceStages).map(([stage, s]) => <div key={stage}><h3 className="h-sub">{s.name}</h3><p className="mt-2 text-slate">{s.line}</p><ul className="mt-4 space-y-2">{services.filter((x) => x.stage === stage).map((x) => <li key={x.slug}><Link href={`/services#${x.slug}`} className="link font-semibold text-blue">{x.name}</Link></li>)}</ul></div>)}</div>
      </div></section>
      <section className="section wrap grid gap-12 lg:grid-cols-2 lg:gap-24">
        <div className="prose [&>h2:first-child]:mt-0"><h2>How to choose a study abroad consultant in Bangalore</h2><p>Whoever you go to, including us, ask these questions before you pay or sign anything:</p><ul><li><strong>Which universities pay you?</strong> Many consultants earn a commission from universities. That is normal, but you should know when it applies to a suggestion.</li><li><strong>What will I pay, and when?</strong> Ask for every fee and the refund terms in writing.</li><li><strong>Who writes my statement?</strong> It should be you. Copied or invented statements can cost you the offer and the visa.</li><li><strong>Can you promise a visa?</strong> Nobody can. Walk away from anyone who does.</li><li><strong>Where does that rule come from?</strong> Ask to see the official page. Rules changed several times in 2026, and old advice is common.</li></ul></div>
        <div><h2 className="h-sub">Compare universities before you visit</h2><p className="mt-3 text-slate">Our directory has {universities} universities. Each list shows the city, degree levels and subjects, and fees where we have checked them.</p><ul className="mt-5 grid gap-x-8 border-t sm:grid-cols-2">{lists.map((c) => <li key={c.slug} className="border-b"><Link href={`/destinations/${c.slug}/universities`} className="block py-3 font-semibold hover:text-blue">Universities in {shortName(c)}</Link></li>)}</ul></div>
      </section>
      {articles.length > 0 && <section className="wrap pb-20"><h2 className="h-section mb-10">Latest guides from our team</h2><div className="grid gap-10 md:grid-cols-3">{articles.slice(0, 3).map((a) => <ArticleItem key={a.slug} a={a} />)}</div></section>}
      <section className="wrap max-w-5xl pb-20"><h2 className="h-section mb-7">Questions students in Bangalore ask</h2><Faqs items={faqs} /></section>
      <section className="bg-sky py-16 lg:py-24"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-24"><h2 className="h-section">Ask a counsellor in Bengaluru</h2><EnquiryForm kind="general" subject="Bangalore page" /></div></section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
