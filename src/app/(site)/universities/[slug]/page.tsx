import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { UniversityRow } from "@/components/site/cards";
import { ConsultButton } from "@/components/site/consult";
import { CourseList } from "@/components/site/course-list";
import { Sources } from "@/components/site/parts";
import { Copy, CountryShape, JsonLd, PageHero } from "@/components/ui/bits";
import { getUniversity, listUniversities } from "@/lib/queries";
import { breadcrumbLd, pageMeta, universityTitle } from "@/lib/seo";
import { areaName, formatDate, formatFees, levelName, relationships } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const found = await getUniversity((await params).slug);
  if (!found) return {};
  const { university: u, country, programmes } = found;
  // Short pages stay out of search results until they have entry requirements or a programme list. The sitemap uses the same rule.
  const noindex = !u.entryRequirements && !programmes.length;
  return pageMeta(`/universities/${u.slug}`, universityTitle(u.name), `${u.overview || `${u.name} in ${u.city}, ${country.name}.`}${u.overview.length < 110 ? " Tuition, intakes, entry requirements and English scores for Indian students." : ""}`, { image: u.imageUrl, noindex });
}

export default async function UniversityPage({ params }: Props) {
  const found = await getUniversity((await params).slug);
  if (!found) notFound();
  const { university: u, country, programmes } = found;
  const similar = (await listUniversities({ country: country.slug }, 4)).filter((x) => x.slug !== u.slug).slice(0, 3);
  // Lists from the university's site link to each course. Lists from an official register name subjects only.
  const named = programmes.some((p) => p.url || !p.researchedOn);
  const fromRegister = named && programmes.some((p) => !p.url && p.researchedOn);
  const researchedOn = programmes.map((p) => p.researchedOn).filter((d) => d !== null).sort().at(-1);
  const crumbs = [{ name: "Universities", href: "/universities" }, { name: u.name, href: `/universities/${u.slug}` }];
  const facts: [string, string][] = [
    ["Tuition", formatFees(u) ? `${formatFees(u)}${u.tuitionNote ? ". See the note below" : ""}` : "Confirm with a counsellor"], ["Intakes", u.intakes.join(", ") || "Confirm with a counsellor"],
    ["Levels", u.levels.map(levelName).join(", ") || "Confirm with a counsellor"], ["Location", [u.city, country.name].filter(Boolean).join(", ")],
  ];
  return (
    <>
      <PageHero title={u.name} crumbs={crumbs} lead={<><span className={`tag ${u.relationship === "partner" ? "bg-leaf text-navy" : "bg-white"}`}>{relationships[u.relationship].label}</span><p className="mt-4">{u.overview || `A university in ${u.city}, ${country.name}.`}</p></>}
        aside={u.imageUrl
          ? <div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src={u.imageUrl} alt={u.name} fill priority sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" />{u.imageCredit && <p className="absolute bottom-0 right-0 bg-navy/75 px-2 py-0.5 text-xs text-white">{u.imageCredit}</p>}</div>
          : <CountryShape slug={country.slug} className="enter mx-auto hidden w-72 opacity-90 lg:block" />}>
        <div className="flex flex-wrap gap-3"><ConsultButton destination={country.name} subject={u.name}>Ask about this university</ConsultButton>{u.website && <a href={u.website} target="_blank" rel="noopener noreferrer" className="btn btn-line bg-white">University website <ArrowUpRight size={17} aria-hidden="true" /></a>}</div>
      </PageHero>
      <dl className="wrap grid gap-px pt-10 sm:grid-cols-2 lg:grid-cols-4">{facts.map(([k, v]) => <div key={k} className="border-t-2 border-navy py-4 pr-6"><dt className="text-slate">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>)}</dl>
      <div className="wrap grid gap-14 py-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
        <div className="space-y-14">
          <section aria-labelledby="programmes"><h2 id="programmes" className="h-section">{named ? "Courses" : programmes.length ? "Degree subjects" : "Courses"}</h2>
            {programmes.length ? <CourseList items={programmes.map(({ id, title, level, duration, url, intakes, tuition }) => ({ id, title, level, duration, url, intakes, tuition }))} />
              : <p className="mt-4 text-slate">Subjects include {u.areas.map(areaName).join(", ") || "a range of disciplines"}. Ask us for the current course list.</p>}
            {programmes.length > 0 && <p className="mt-4 text-slate">{named
              ? `From the university's own website${researchedOn ? `, checked on ${formatDate(researchedOn)}` : ""}. Fees are tuition for international students. Where a start month or fee is missing, the page did not state it clearly. We confirm both with the university before you apply.${fromRegister ? " Subjects without a link are from the US Department of Education's list of degrees awarded." : ""}`
              : `Subjects in which this university has recently awarded degrees, from the US Department of Education${researchedOn ? `, checked on ${formatDate(researchedOn)}` : ""}. Course names, start months and fees are on the university's own site, and we confirm them with you.`}</p>}
          </section>
          {([["Entry requirements", u.entryRequirements], ["English language", u.englishRequirements], ["Tuition fees", [formatFees(u), u.tuitionNote].filter(Boolean).join(". ").replace("..", ".")], ["Application deadlines", u.deadlines], ["Scholarships", u.scholarships]] as const).filter(([, text]) => text?.trim()).map(([title, text]) => <section key={title}><h2 className="h-section mb-4 text-[clamp(1.6rem,2.5vw,2.1rem)]">{title}</h2><Copy text={text} /></section>)}
          {!u.entryRequirements.trim() && <section><h2 className="h-section mb-4 text-[clamp(1.6rem,2.5vw,2.1rem)]">Entry requirements and dates</h2><p className="text-slate">These depend on your course and intake. Ask us and we will check them with the university for you.</p></section>}
          <Sources items={u.sources} checkedOn={u.checkedOn} />
        </div>
        <aside className="h-fit rounded-lg bg-sky p-6 lg:sticky lg:top-28 lg:p-8">
          <h2 className="h-sub">Ask about {u.name}</h2>
          <p className="mb-6 mt-2 text-slate">We will tell you how your profile compares and what to prepare.</p>
          <EnquiryForm kind="university" destination={country.name} subject={u.name} />
        </aside>
      </div>
      {similar.length > 0 && <section className="wrap pb-20" aria-labelledby="similar"><h2 id="similar" className="h-section mb-6">Also in {country.name}</h2><ul className="border-t">{similar.map((x) => <UniversityRow key={x.id} u={x} />)}</ul><Link href={`/destinations/${country.slug}`} className="link mt-7 inline-block font-semibold text-blue">What studying in {country.name} involves</Link></section>}
      <p className="wrap pb-16 text-[.95rem] text-slate">{u.relationship === "partner" ? `Partnership verified${u.partnerVerifiedOn ? ` on ${formatDate(u.partnerVerifiedOn)}` : ""}.` : `${u.name} is listed for student guidance. This is not a claim of partnership or endorsement.`} Names belong to their owners.</p>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: u.name, ...(u.website ? { url: u.website, sameAs: u.website } : {}), address: { "@type": "PostalAddress", addressLocality: u.city, addressCountry: country.name } }} />
    </>
  );
}
