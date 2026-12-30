import { photos } from "@/content/photos";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ArticleItem, ScholarshipItem, UniversityRow } from "@/components/site/cards";
import { ConsultButton } from "@/components/site/consult";
import { Faqs, OnThisPage, Sources } from "@/components/site/parts";
import { Copy, CountryShape, JsonLd, PageHero } from "@/components/ui/bits";
import { bengaluruPage } from "@/content/bengaluru-pages";
import { distanceFromHome, places } from "@/content/geo";
import { getCountry, listArticles, listCountries, listScholarships, listUniversities } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { COUNTRY_LIST_MIN, areas, formatDate, mentions, shortName, withThe } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const country = await getCountry((await params).slug);
  if (!country) return {};
  return pageMeta(`/destinations/${country.slug}`, `Study in ${shortName(country)} from India: fees, visa and work rules`, `${country.summary} Fees, living costs, admission, student visa and post-study work rules with official sources.`, { image: country.imageUrl });
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-title`} className="border-b py-11 first:pt-0"><h2 id={`${id}-title`} className="h-section mb-5 text-[clamp(1.75rem,2.8vw,2.4rem)]">{title}</h2>{children}</section>;
}

export default async function CountryPage({ params }: Props) {
  const country = await getCountry((await params).slug);
  if (!country) notFound();
  const [universities, scholarships, articles, countries] = await Promise.all([listUniversities({ country: country.slug }, 6), listScholarships(country.slug), listArticles(), listCountries()]);
  const guides = articles.filter((a) => mentions(country, `${a.title} ${a.excerpt}`)).slice(0, 8);
  const total = countries.find((c) => c.slug === country.slug)?.universities ?? 0;
  const own = scholarships.filter((s) => s.countrySlug === country.slug);
  const name = withThe(country.name);
  const crumbs = [{ name: "Destinations", href: "/destinations" }, { name: country.name, href: `/destinations/${country.slug}` }];
  const local = bengaluruPage(country.slug);
  const place = places[country.slug];
  const photo = photos.find((p) => p.src === country.imageUrl);
  const areaSlug = (label: string) => Object.entries(areas).find(([, v]) => v.toLowerCase() === label.toLowerCase())?.[0];
  const checked = country.checkedOn && <p className="mb-5 w-fit rounded-md bg-sky px-3 py-1.5 text-[.95rem]">Checked against official sources on {formatDate(country.checkedOn)}. <a href="#sources" className="font-semibold text-blue underline underline-offset-2">See them</a></p>;
  const sections: [string, string][] = [["why", "Why study here"], ["system", "Education system"], ["universities", "Universities"], ["courses", "Popular courses"], ["admission", "Admission"], ["english", "English language"], ["costs", "Fees and living costs"], ["scholarships", "Scholarships"], ["visa", "Student visa"], ["work", "Work after study"], ["timeline", "Timeline"], ["faqs", "Questions"], ["guides", "Guides"], ["enquire", "Ask a counsellor"]];
  const empty = new Set([!country.educationSystem && "system", !country.scholarships && !own.length && "scholarships", !country.timeline.length && "timeline", !country.faqs.length && "faqs", !guides.length && "guides"]);

  return (
    <>
      <PageHero title={`Study in ${name}`} crumbs={crumbs} lead={country.summary}
        aside={<CountryShape slug={country.slug} marker className="enter mx-auto w-full max-w-[25rem]" />}>
        <div className="flex flex-wrap gap-3"><ConsultButton destination={country.name} /><a href="#visa" className="btn btn-line bg-white">Visa guidance</a></div>
        {local && <p className="mt-5"><Link href={local.path} className="link font-semibold text-blue">{local.allIndia ?? "In Bengaluru? See the steps you can do here"}</Link></p>}
        <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-3">
          {([["Capital", country.capital], ["Currency", country.currency], ["From Bengaluru", place ? `${distanceFromHome(place).toLocaleString("en-IN")} km to ${place.city}` : ""]] as const).map(([k, v]) => v && <div key={k}><dt className="text-[.95rem] text-slate">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
        </dl>
      </PageHero>
      {country.imageUrl && (
        <figure className="wrap mt-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[21/9]"><Image src={country.imageUrl} alt={photo?.alt ?? ""} fill sizes="(min-width: 1360px) 80rem, 92vw" className="object-cover" /></div>
          {(photo || country.imageCredit) && <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[.95rem] text-slate">
            {photo && <span>{photo.caption}</span>}
            {photo ? <Link href="/photo-credits" className="link">Photo: {photo.author}, {photo.licence}</Link> : <span>{country.imageCredit}</span>}
          </figcaption>}
        </figure>
      )}
      <div className="wrap grid gap-16 py-16 lg:grid-cols-[13rem_minmax(0,1fr)] lg:py-24">
        <OnThisPage items={sections.filter(([id]) => !empty.has(id))} />
        <div>
          <Section id="why" title={`Why study in ${name}?`}><ul className="grid gap-x-12 gap-y-6 md:grid-cols-2">{country.whyStudy.map((w) => <li key={w} className="border-l-[3px] border-leaf pl-5">{w}</li>)}</ul></Section>
          {!empty.has("system") && <Section id="system" title="How the education system works"><Copy text={country.educationSystem} /></Section>}
          <Section id="universities" title="Universities to look at">
            {universities.length ? <><ul className="border-t">{universities.map((u) => <UniversityRow key={u.id} u={u} />)}</ul><Link href={total >= COUNTRY_LIST_MIN ? `/destinations/${country.slug}/universities` : `/universities?country=${country.slug}`} className="link mt-7 inline-block font-semibold text-blue">{total > universities.length ? `See all ${total} universities in ${name}` : `Search universities in ${name}`}</Link></> : <p className="text-slate">We are checking details with each university. Ask us and we will suggest options for your profile.</p>}
          </Section>
          <Section id="courses" title="Popular courses"><ul className="flex flex-wrap gap-x-7 gap-y-2">{country.popularCourses.map((c) => { const slug = areaSlug(c); return <li key={c} className="font-display text-[1.5rem]">{slug ? <Link href={`/courses/${slug}`} className="hover:text-blue">{c}</Link> : c}</li>; })}</ul></Section>
          <Section id="admission" title="Admission requirements"><Copy text={country.admissionRequirements} /></Section>
          <Section id="english" title="English language requirements"><Copy text={country.englishRequirements} /></Section>
          <Section id="costs" title="What it costs"><div className="grid gap-10 md:grid-cols-2"><div><h3 className="h-sub mb-2">Tuition fees</h3><Copy text={country.tuition} /></div><div><h3 className="h-sub mb-2">Living expenses</h3><Copy text={country.livingCosts} /></div></div></Section>
          {!empty.has("scholarships") && <Section id="scholarships" title="Scholarship opportunities"><Copy text={country.scholarships} />{own.length > 0 && <ul className="mt-6 border-t">{own.map((s) => <ScholarshipItem key={s.id} s={s} />)}</ul>}</Section>}
          <Section id="visa" title="Student visa guidance">{checked}<Copy text={country.visa} /><p className="mt-5 max-w-[68ch] text-slate">Visa decisions are made only by the government of {name}. We help you prepare. We cannot promise approval.</p></Section>
          <Section id="work" title="Working after your studies">{checked}<Copy text={country.postStudyWork} /><p className="mt-5 max-w-[68ch] text-slate">Permission to stay is not a job offer. Plan your finances without counting on either.</p></Section>
          {!empty.has("timeline") && <Section id="timeline" title="Application timeline">
            <ol className="relative border-l-[3px] border-leaf pl-7">{country.timeline.map((s) => <li key={s.when + s.what} className="relative pb-7 last:pb-0"><span aria-hidden="true" className="absolute -left-[2.2rem] top-2 size-3 rounded-full bg-leafink ring-4 ring-white" /><strong className="block font-semibold">{s.when}</strong><span className="text-slate">{s.what}</span></li>)}</ol>
          </Section>}
          {!empty.has("faqs") && <Section id="faqs" title="Common questions"><Faqs items={country.faqs} /></Section>}
          {!empty.has("guides") && <Section id="guides" title={`Guides for ${name}`}><div className="grid gap-10 md:grid-cols-2">{guides.map((a) => <ArticleItem key={a.slug} a={a} />)}</div></Section>}
          <section id="enquire" aria-labelledby="enquire-title" className="py-11">
            <h2 id="enquire-title" className="h-section">Ask about studying in {name}</h2>
            <p className="mb-7 mt-3 text-slate">Your question goes straight to our counselling team.</p>
            <EnquiryForm kind="country" destination={country.name} subject={`Study in ${name}`} />
          </section>
          <div id="sources"><Sources items={country.sources} checkedOn={country.checkedOn} /></div>
        </div>
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
