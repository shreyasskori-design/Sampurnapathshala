import Image from "next/image";
import Link from "next/link";
import { CallToAction } from "@/components/site/parts";
import { Copy, JsonLd, PageHero, Swoosh } from "@/components/ui/bits";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMeta("/about", "About us", "Sampurna Pathshala is an overseas education consultancy in Bengaluru. Read our mission, how we counsel students, and what we commit to.");
const crumbs = [{ name: "About", href: "/about" }];

export default async function About() {
  const { founder, about } = await getSettings();
  return (
    <>
      <PageHero title={about.title} crumbs={crumbs} lead={about.intro} />
      <section className="section wrap grid gap-14 lg:grid-cols-2 lg:gap-24">
        <div><h2 className="h-section">Our vision</h2><p className="lead mt-5">{about.vision}</p></div>
        <div><h2 className="h-section">Our mission</h2><p className="lead mt-5">{about.mission}</p></div>
      </section>
      <section className="on-navy section"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><div><h2 className="h-section">Our philosophy</h2><Swoosh className="mt-8 w-60" /></div><p className="font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.28]">{about.philosophy}</p></div></section>
      <section className="section wrap"><h2 className="h-section max-w-[18ch]">How we counsel students</h2>
        <ol className="mt-10 border-t">{about.approach.map(({ title: t, text: d }) => <li key={t} className="grid gap-2 border-b py-7 md:grid-cols-[1fr_2fr]"><h3 className="text-[1.9rem]">{t}</h3><p className="max-w-xl text-slate md:pt-2">{d}</p></li>)}</ol>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3"><Link href="/services" className="link font-semibold text-blue">See all our services</Link><Link href="/journey" className="link font-semibold text-blue">Follow the process step by step</Link></div>
      </section>
      <section className="section bg-sky" aria-labelledby="founder">
        <div className="wrap">
          {founder.published && founder.name ? (
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
              {founder.photoUrl ? <div className="relative aspect-[4/5] overflow-hidden rounded-lg"><Image src={founder.photoUrl} alt={founder.name} fill sizes="(min-width: 1024px) 38vw, 92vw" className="object-cover" /></div> : null}
              <div><h2 id="founder" className="h-section">{founder.name}</h2><p className="mt-2 text-lg text-slate">{founder.title}</p>{founder.message && <blockquote className="mt-7 border-l-[4px] border-leaf pl-6 font-display text-[1.6rem] leading-snug">{founder.message}</blockquote>}<div className="mt-7 space-y-5"><Copy text={founder.biography} fallback="" />{founder.background && <Copy text={founder.background} />}</div></div>
            </div>
          ) : (
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><div aria-hidden="true" className="grid aspect-[4/5] max-w-xs place-items-center overflow-hidden rounded-lg bg-[linear-gradient(160deg,var(--color-deep),var(--color-blue))]"><svg viewBox="0 0 200 250" className="size-full" fill="none"><circle cx="100" cy="98" r="38" fill="#fff" opacity=".16" /><path d="M28 250c4-62 34-92 72-92s68 30 72 92Z" fill="#fff" opacity=".16" /><path d="M-4 232C60 226 150 190 206 96" stroke="var(--color-leaf)" strokeWidth="5" strokeLinecap="round" /></svg></div><div><h2 id="founder" className="h-section">Meet our founder</h2><p className="lead mt-5 max-w-xl">The founder&apos;s profile and message to students will appear here.</p></div></div>
          )}
        </div>
      </section>
      <section className="section wrap grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div><h2 className="h-section">What we value</h2><dl className="mt-8 space-y-6">{about.values.map(({ title: t, text: d }) => <div key={t}><dt className="font-display text-2xl">{t}</dt><dd className="mt-1 text-slate">{d}</dd></div>)}</dl></div>
        <div><h2 className="h-section">Our commitment to students</h2><ul className="mt-8 border-t">{about.commitments.map((c) => <li key={c} className="border-b py-4">{c}</li>)}</ul></div>
      </section>
      <CallToAction />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
