import Link from "next/link";
import { FilterForm } from "@/components/site/filter-form";
import { UniversityRow } from "@/components/site/cards";
import { CallToAction } from "@/components/site/parts";
import { ConsultButton } from "@/components/site/consult";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listCountries, searchUniversities, universityFacets, type UniversityFilters } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { COUNTRY_LIST_MIN, relationships, shortName } from "@/lib/site";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const crumbs = [{ name: "Universities", href: "/universities" }];
const keys = ["q", "country", "city", "area", "level", "intake", "currency", "maxFee", "status", "page"] as const;

async function filters(searchParams: Props["searchParams"]) {
  const raw = await searchParams;
  return Object.fromEntries(keys.flatMap((k) => { const v = raw[k]; const one = Array.isArray(v) ? v[0] : v; return one ? [[k, one]] : []; })) as UniversityFilters;
}
export async function generateMetadata({ searchParams }: Props) {
  // Filtered views stay out of search engines, which should index the directory itself.
  return pageMeta("/universities", "Universities abroad for Indian students", "Search universities abroad by country, city, subject, degree level, tuition fee and intake. Every listing shows its relationship with us plainly.", { noindex: Object.keys(await filters(searchParams)).length > 0 });
}

export default async function Universities({ searchParams }: Props) {
  const f = await filters(searchParams);
  const [{ rows, total, page, pages }, countries, facets] = await Promise.all([searchUniversities(f), listCountries(), universityFacets()]);
  const link = (p: number) => `/universities?${new URLSearchParams({ ...f, page: String(p) } as Record<string, string>)}`;
  const status = f.status && f.status in relationships ? (f.status as keyof typeof relationships) : null;
  return (
    <>
      <PageHero title="Find your university" crumbs={crumbs} lead="Search by name, city or subject, then narrow by level, fee and intake. You can share the address of any search." />
      <div className="wrap grid gap-12 py-12 lg:grid-cols-[18rem_minmax(0,1fr)] lg:py-16">
        <FilterForm key={JSON.stringify(f)} values={f} countries={countries.map(({ slug, name }) => ({ slug, name }))} cities={facets.cities} currencies={facets.currencies} />
        <div>
          <h2 className="sr-only">Results</h2>
          <p role="status" className="border-b pb-4 text-lg"><strong className="font-semibold">{total}</strong> {total === 1 ? "university" : "universities"}{status ? `, ${relationships[status].label.toLowerCase()}` : ""}</p>
          {rows.length ? <ul>{rows.map((u) => <UniversityRow key={u.id} u={u} />)}</ul> : (
            <div className="py-14">
              <h2 className="h-sub">{status === "partner" ? "No official partners are listed yet" : "Nothing matches all of those filters"}</h2>
              <p className="mt-3 max-w-xl text-slate">{status === "partner" ? "A university appears here only once an agreement with Sampurna Pathshala has been verified. We can still guide you in applying to every university in the directory." : "Remove one filter, or tell us what you are looking for. Our directory is a starting point, not a limit."}</p>
              <div className="mt-6 flex flex-wrap gap-3"><Link href="/universities" className="btn btn-line">Clear all filters</Link><ConsultButton>Ask a counsellor</ConsultButton></div>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Result pages" className="mt-10 flex items-center justify-between gap-4">
              {page > 1 ? <Link href={link(page - 1)} rel="prev" className="btn btn-line btn-sm">Previous</Link> : <span />}
              <span className="text-slate">Page {page} of {pages}</span>
              {page < pages ? <Link href={link(page + 1)} rel="next" className="btn btn-line btn-sm">Next</Link> : <span />}
            </nav>
          )}
          <nav aria-labelledby="by-country" className="mt-14"><h2 id="by-country" className="h-sub">Full lists by country</h2><ul className="mt-4 flex flex-wrap gap-x-7 gap-y-2.5">{countries.filter((c) => c.universities >= COUNTRY_LIST_MIN).map((c) => <li key={c.slug}><Link href={`/destinations/${c.slug}/universities`} className="link font-semibold text-blue">Universities in {shortName(c)}</Link></li>)}</ul></nav>
          <p className="mt-12 rounded-lg bg-ivory p-6 text-[.97rem] text-slate">A listing does not mean a partnership. Fees and dates come from each university&apos;s public pages on the date shown, and they change. Confirm them with the university before you pay anything.</p>
        </div>
      </div>
      <CallToAction title="Want a shortlist made for you?" text="We will suggest ambitious, likely and safe choices for your marks and budget." />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
