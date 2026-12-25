import Link from "next/link";
import { CallToAction } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listCourses } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { levelName, levels } from "@/lib/site";

export const metadata = pageMeta("/courses", "Courses to study abroad", "Explore business, engineering, computing, health, law, design and more at every level, with entry advice for Indian students.");
const crumbs = [{ name: "Courses", href: "/courses" }];

export default async function Courses({ searchParams }: { searchParams: Promise<{ level?: string; q?: string }> }) {
  const { level, q } = await searchParams;
  const term = (typeof q === "string" ? q : "").trim().toLowerCase();
  const chosen = typeof level === "string" && level in levels ? level : "";
  const all = await listCourses();
  const courses = all.filter((c) => (!chosen || c.levels.includes(chosen)) && (!term || [c.name, c.summary, ...c.specialisations, ...c.careers].join(" ").toLowerCase().includes(term)));
  const href = (l: string) => { const p = new URLSearchParams({ ...(l && { level: l }), ...(term && { q: term }) }).toString(); return `/courses${p ? `?${p}` : ""}`; };
  return (
    <>
      <PageHero title="Find a subject that fits" crumbs={crumbs} lead="Choose a level, or search for a specialisation or a career. Each page is written for students who are still deciding.">
        <form action="/courses" role="search" className="flex max-w-xl gap-2">
          {chosen && <input type="hidden" name="level" value={chosen} />}
          <input name="q" type="search" defaultValue={term} aria-label="Subject, specialisation or career" placeholder="Robotics, nursing, audit..." className="field" /><button className="btn btn-primary">Search</button>
        </form>
      </PageHero>
      <div className="wrap py-12 lg:py-16">
        <nav aria-label="Degree level" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2">
          {["", ...Object.keys(levels)].map((l) => <Link key={l} href={href(l)} scroll={false} aria-current={l === chosen ? "true" : undefined} className="btn btn-sm shrink-0 border-[1.5px] border-line aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white">{l ? levelName(l) : "All levels"}</Link>)}
        </nav>
        <p role="status" className="mt-6 text-slate">{courses.length} {courses.length === 1 ? "subject" : "subjects"}{term && ` for “${term}”`}</p>
        {courses.length ? <ul className="mt-4 grid gap-x-16 border-t md:grid-cols-2">{courses.map((c) => (
          <li key={c.slug} className="border-b"><Link href={`/courses/${c.slug}`} className="group block py-7"><span className="font-display text-[1.75rem] leading-tight transition-colors group-hover:text-blue">{c.name}</span><span className="mt-2 block text-slate">{c.summary}</span><span className="mt-3 block text-[.95rem] text-slate">{c.levels.map(levelName).join(", ")}</span></Link></li>
        ))}</ul> : <p className="mt-8">Nothing matches. <Link href="/courses" className="font-semibold text-blue underline">Show every subject</Link></p>}
      </div>
      <CallToAction title="Between two subjects?" text="Tell us what you enjoy and what you are good at. We will show you where each could lead." />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
