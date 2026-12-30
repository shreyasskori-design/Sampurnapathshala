import Link from "next/link";
import { ConsultButton } from "@/components/site/consult";
import { CallToAction, Faqs } from "@/components/site/parts";
import { Copy, JsonLd, PageHero } from "@/components/ui/bits";
import { listServices } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { BRAND, serviceDelivery, serviceStages, SITE_URL } from "@/lib/site";

export const metadata = pageMeta("/services", "Our end-to-end study abroad services", "Counselling, university applications, education loans, visa support, accommodation, flights and arrival help, managed by one team for students across India.");
const crumbs = [{ name: "Services", href: "/services" }];
const faqs = [
  { q: "Do I have to live in Bengaluru?", a: "No. We help students from every part of India by phone and video, and you can send documents online. You are welcome to visit our Bengaluru office if you can." },
  { q: "Can I use only one or two of these services?", a: "Yes. Some students come to us only for a loan or for visa interview practice. Tell us what you have already done, and we will start from there." },
  { q: "What does “with our partners” mean?", a: "We arrange the service through an established partnership. A bank decides on its own loan and a housing provider sets its own contract. Our team stays your point of contact." },
  { q: "Do these services cost anything?", a: "No. Our service is free for students, from the first consultation to your arrival. You pay only outside costs, such as tuition, application, test and visa fees, flights and rent, straight to the organisations that charge them." },
  { q: "Can you guarantee a loan, an admission or a visa?", a: "No. Banks, universities and governments make those decisions. We make sure that what they receive from you is complete, truthful and on time." },
];

export default async function Services() {
  const services = await listServices();
  const stages = (Object.keys(serviceStages) as (keyof typeof serviceStages)[]).map((key) => ({ key, ...serviceStages[key], items: services.filter((s) => s.stage === key) })).filter((s) => s.items.length);
  return (
    <>
      <PageHero title="Everything between here and your new campus" crumbs={crumbs} lead="We manage these services through our own operations, teams and established partnerships. You deal with one team, online or at our Bengaluru office, from the first conversation until you have settled in."><ConsultButton /></PageHero>
      <nav aria-label="Stages" className="sticky top-[4.75rem] z-20 border-b bg-white lg:top-[5.5rem]"><ul className="wrap flex gap-7 overflow-x-auto py-3.5 font-semibold">{stages.map((s) => <li key={s.key} className="shrink-0"><a href={`#${s.key}`} className="hover:text-blue">{s.name}</a></li>)}</ul></nav>
      <div className="wrap">
        {stages.map((stage) => (
          <section key={stage.key} aria-labelledby={stage.key} className="grid gap-x-20 gap-y-8 border-b py-16 last:border-b-0 lg:grid-cols-[1fr_1.9fr] lg:py-24">
            <div className="lg:sticky lg:top-44 lg:self-start"><h2 id={stage.key} className="h-section scroll-mt-44">{stage.name}</h2><p className="lead mt-3 max-w-xs">{stage.line}</p></div>
            <ul className="space-y-12">
              {stage.items.map((s) => (
                <li key={s.slug} id={s.slug} className="scroll-mt-44">
                  <h3 className="h-sub">{s.name}</h3>
                  <p className="mt-2 max-w-2xl text-lg">{s.summary}</p>
                  {s.body && <div className="mt-4 text-slate"><Copy text={s.body} /></div>}
                  <p className="mt-4"><span className={`tag ${s.delivery === "own" ? "" : "bg-[#f3ead8] text-[#5e4a1d]"}`}>{serviceDelivery[s.delivery]}</span></p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="bg-ivory py-16 lg:py-24"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-20"><div><h2 className="h-section">Common questions</h2><Link href="/journey" className="link mt-5 inline-block font-semibold text-blue">Follow the process step by step</Link></div><Faqs items={faqs} /></div></section>
      <CallToAction title="Tell us where you are in the process" text="Our service is free for students, whether you are starting out or already hold an offer." />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "OfferCatalog", name: `${BRAND} services`, itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.summary, url: `${SITE_URL}/services#${s.slug}`, provider: { "@id": `${SITE_URL}/#organisation` }, areaServed: "IN" } })) }} />
    </>
  );
}
