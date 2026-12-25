import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ConsultButton } from "@/components/site/consult";
import { Sources } from "@/components/site/parts";
import { Copy, CountryShape, JsonLd, PageHero } from "@/components/ui/bits";
import { getCountry, listCountries, listCountryUniversities, type UniversityCardData } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { COUNTRY_LIST_MIN, SITE_URL, areaName, formatFees, levelName, shortName } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const [country, list] = await Promise.all([getCountry(slug), listCountryUniversities(slug)]);
  if (!country || list.length < COUNTRY_LIST_MIN) return null;
  const priced = list.filter((u) => u.tuitionMin != null || u.tuitionMax != null);
  // Fees can be ranked only when the same note describes them, so that like is compared with like.
  const notes = new Map<string, UniversityCardData[]>();
  for (const u of priced) if (u.tuitionNote && u.tuitionMin) notes.set(u.tuitionNote, [...(notes.get(u.tuitionNote) ?? []), u]);
  const [note, comparable] = [...notes].sort((a, b) => b[1].length - a[1].length)[0] ?? ["", []];
  const lowest = comparable.length >= 20 ? [...comparable].sort((a, b) => a.tuitionMin! - b.tuitionMin!).slice(0, 15) : [];
  return { country, list, lowest, note, showFees: priced.length > list.length / 2, name: shortName(country) };
}

export async function generateMetadata({ params }: Props) {
  const found = await load((await params).slug);
  if (!found) return {};
  const { country, list, name, showFees } = found;
  return pageMeta(`/destinations/${country.slug}/universities`, `Universities in ${name} for Indian students: ${showFees ? "list with fees" : "full list"}`,
    `${list.length} universities in ${name} with city, degree levels${showFees ? ", tuition fees" : ""} and subjects, plus entry, English and cost rules for Indian students.`, { image: country.imageUrl });
}

export default async function CountryUniversities({ params }: Props) {
  const found = await load((await params).slug);
  if (!found) notFound();
  const { country, list, lowest, note, showFees, name } = found;
  const others = (await listCountries()).filter((c) => c.universities >= COUNTRY_LIST_MIN && c.slug !== country.slug);
  const crumbs = [{ name: "Destinations", href: "/destinations" }, { name: country.name, href: `/destinations/${country.slug}` }, { name: "Universities", href: `/destinations/${country.slug}/universities` }];
  const cities = new Set(list.map((u) => u.city).filter(Boolean)).size;
  const table = (rows: UniversityCardData[], fees: boolean) => (
    <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[38rem] text-left">
      <thead><tr className="border-b-2 border-navy">{["University", "City", "Levels", fees ? "Tuition" : "Subjects"].map((h) => <th key={h} scope="col" className="py-2.5 pr-5 font-semibold">{h}</th>)}</tr></thead>
      <tbody>{rows.map((u) => (
        <tr key={u.id} className="border-b align-top">
          <td className="py-3 pr-5"><Link href={`/universities/${u.slug}`} className="font-semibold text-blue underline underline-offset-2">{u.name}</Link></td>
          <td className="py-3 pr-5">{u.city}</td>
          <td className="py-3 pr-5 text-slate">{u.levels.map(levelName).join(", ") || "Ask us"}</td>
          <td className="py-3 pr-5 text-slate">{fees ? formatFees(u) ?? "Ask us" : `${u.areas.slice(0, 3).map(areaName).join(", ")}${u.areas.length > 3 ? ` and ${u.areas.length - 3} more` : ""}`}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
  const brief = ([["What tuition costs", country.tuition], ["Money you need to show and live on", country.livingCosts], ["Entry requirements", country.admissionRequirements], ["English language", country.englishRequirements]] as const).filter(([, text]) => text?.trim());
  return (
    <>
      <PageHero title={`Universities in ${name} for Indian students`} crumbs={crumbs} lead={`${list.length} universities in ${cities} cities, with what each one teaches${showFees ? " and what it charges" : ""}. Open any name for details, or ask us which ones suit your marks and budget.`}
        aside={<CountryShape slug={country.slug} className="enter mx-auto hidden w-72 opacity-90 lg:block" />}>
        <div className="flex flex-wrap gap-3"><ConsultButton destination={country.name}>Get a shortlist for my marks</ConsultButton><Link href={`/universities?country=${country.slug}`} className="btn btn-line bg-white">Filter by subject or fee</Link></div>
      </PageHero>
      <div className="wrap space-y-16 py-16 lg:py-20">
        {lowest.length > 0 && <section aria-labelledby="lowest"><h2 id="lowest" className="h-section">Lowest published fees on our list</h2><p className="mt-4 max-w-[68ch] text-slate">{note} Some are community colleges with two-year courses. International students can be charged a different rate, and living costs come on top, so confirm the figure for your course.</p>{table(lowest, true)}</section>}
        <section aria-labelledby="all"><h2 id="all" className="h-section">All {list.length} universities, A to Z</h2>{showFees && note && <p className="mt-4 max-w-[68ch] text-slate">{lowest.length ? "Fees follow the same basis unless the university's own page says otherwise." : note}</p>}{table(list, showFees)}
          <p className="mt-5 max-w-[68ch] text-slate">A listing does not mean a partnership or an endorsement. Confirm fees and dates with the university before you pay anything.</p></section>
        <section aria-labelledby="brief"><h2 id="brief" className="h-section">Before you shortlist</h2>
          <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">{brief.map(([title, text]) => <div key={title}><h3 className="h-sub mb-2">{title}</h3><Copy text={text} /></div>)}</div>
          <Link href={`/destinations/${country.slug}`} className="link mt-8 inline-block font-semibold text-blue">Visa, work rights and timeline for {name}</Link></section>
        <section aria-labelledby="ask" className="grid gap-10 rounded-lg bg-sky p-6 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:p-12"><div><h2 id="ask" className="h-section">Which of these could take you?</h2><p className="mt-4 text-slate">Send your marks, course and budget. A counsellor will reply with ambitious, likely and safe choices.</p></div><EnquiryForm kind="country" destination={country.name} subject={`Universities in ${name}`} /></section>
        <nav aria-labelledby="others"><h2 id="others" className="h-sub">University lists for other countries</h2><ul className="mt-4 flex flex-wrap gap-x-7 gap-y-2.5">{others.map((c) => <li key={c.slug}><Link href={`/destinations/${c.slug}/universities`} className="link font-semibold text-blue">Universities in {shortName(c)}</Link></li>)}</ul></nav>
        <Sources items={country.sources} checkedOn={country.checkedOn} />
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `Universities in ${name}`, numberOfItems: list.length, itemListElement: list.map((u, i) => ({ "@type": "ListItem", position: i + 1, name: u.name, url: `${SITE_URL}/universities/${u.slug}` })) }} />
    </>
  );
}
