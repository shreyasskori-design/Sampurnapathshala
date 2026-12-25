import Image from "next/image";
import Link from "next/link";
import { CallToAction } from "@/components/site/parts";
import { Copy, JsonLd, PageHero, Swoosh } from "@/components/ui/bits";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { COMPANY_NAME } from "@/lib/site";

export const metadata = pageMeta("/about", "About us", "Sampurna Pathshala is an overseas education consultancy in Bengaluru. Read our mission, how we counsel students, and what we commit to.");
const crumbs = [{ name: "About", href: "/about" }];
const approach = [
  ["Listen", "The first conversation is about the student, not about a country or a commission."],
  ["Check", "We compare your profile with published entry rules and tell you where the gaps are."],
  ["Compare", "Two or three routes, side by side, with full costs and the risks of each."],
  ["Prepare", "Deadlines, documents and drafts, with one checklist that you and your parents can both follow."],
] as const;
const values = [["Honesty", "We say what is unlikely as clearly as we say what is possible."], ["Care", "This is a family decision. We make time for everyone in it."], ["Accuracy", "We go to the official source and write down the date."], ["Independence", "You choose the university, the lender and the flight. We explain the choice."]] as const;
const commitments = ["Tell you which services are ours and which come from outside providers", "Tell you about any fee in writing before you agree to it", "Never promise admission, a scholarship, a visa or a job", "Never submit a false or altered document", "Keep your personal information private, and delete it when you ask, as the law allows"];

export default async function About() {
  const { founder } = await getSettings();
  return (
    <>
      <PageHero title="Complete guidance, in the full sense of the word" crumbs={crumbs} lead={<>Sampurna means complete, and pathshala means a place of learning. {COMPANY_NAME} is an overseas education consultancy in Bengaluru for Indian students who want to study abroad.</>} />
      <section className="section wrap grid gap-14 lg:grid-cols-2 lg:gap-24">
        <div><h2 className="h-section">Our vision</h2><p className="lead mt-5">Every capable student in India should be able to weigh a global education on clear facts, whatever school or city they come from.</p></div>
        <div><h2 className="h-section">Our mission</h2><p className="lead mt-5">To guide students and their families through choosing, applying for, funding and beginning an education abroad, with honest advice at each step.</p></div>
      </section>
      <section className="on-navy section"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><div><h2 className="h-section">Our philosophy</h2><Swoosh className="mt-8 w-60" /></div><p className="font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.28]">The best university for you is the one where your mind, your budget and your life all fit. A ranking knows nothing about two of those.</p></div></section>
      <section className="section wrap"><h2 className="h-section max-w-[18ch]">How we counsel students</h2>
        <ol className="mt-10 border-t">{approach.map(([t, d]) => <li key={t} className="grid gap-2 border-b py-7 md:grid-cols-[1fr_2fr]"><h3 className="text-[1.9rem]">{t}</h3><p className="max-w-xl text-slate md:pt-2">{d}</p></li>)}</ol>
        <Link href="/journey" className="link mt-8 inline-block font-semibold text-blue">See all twenty steps</Link>
      </section>
      <section className="section bg-sky" aria-labelledby="founder">
        <div className="wrap">
          {founder.published && founder.name ? (
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
              {founder.photoUrl ? <div className="relative aspect-[4/5] overflow-hidden rounded-lg"><Image src={founder.photoUrl} alt={founder.name} fill sizes="(min-width: 1024px) 38vw, 92vw" className="object-cover" /></div> : null}
              <div><h2 id="founder" className="h-section">{founder.name}</h2><p className="mt-2 text-lg text-slate">{founder.title}</p>{founder.message && <blockquote className="mt-7 border-l-[4px] border-leaf pl-6 font-display text-[1.6rem] leading-snug">{founder.message}</blockquote>}<div className="mt-7 space-y-5"><Copy text={founder.biography} fallback="" />{founder.background && <Copy text={founder.background} />}</div></div>
            </div>
          ) : (
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><div aria-hidden="true" className="hidden aspect-[4/5] max-w-xs rounded-lg border-2 border-dashed border-[#9fb9cf] lg:block" /><div><h2 id="founder" className="h-section">Meet our founder</h2><p className="lead mt-5 max-w-xl">Our founder&apos;s profile and message will be published here soon.</p></div></div>
          )}
        </div>
      </section>
      <section className="section wrap grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div><h2 className="h-section">What we value</h2><dl className="mt-8 space-y-6">{values.map(([t, d]) => <div key={t}><dt className="font-display text-2xl">{t}</dt><dd className="mt-1 text-slate">{d}</dd></div>)}</dl></div>
        <div><h2 className="h-section">Our commitment to students</h2><ul className="mt-8 border-t">{commitments.map((c) => <li key={c} className="border-b py-4">{c}</li>)}</ul></div>
      </section>
      <CallToAction />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
