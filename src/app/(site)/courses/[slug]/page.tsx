import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { UniversityRow } from "@/components/site/cards";
import { ConsultButton } from "@/components/site/consult";
import { Copy, JsonLd, PageHero } from "@/components/ui/bits";
import { getCourse, listProgrammes, listUniversities } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { levelName } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const c = await getCourse((await params).slug);
  return c ? pageMeta(`/courses/${c.slug}`, `Study ${c.name} abroad: entry, courses and careers`, `${c.summary} Specialisations, entry profile, careers and universities for Indian students.`) : {};
}

export default async function CoursePage({ params }: Props) {
  const c = await getCourse((await params).slug);
  if (!c) notFound();
  const [programmes, universities] = await Promise.all([listProgrammes(c.slug, 12), listUniversities({ area: c.slug }, 6)]);
  const crumbs = [{ name: "Courses", href: "/courses" }, { name: c.name, href: `/courses/${c.slug}` }];
  return (
    <>
      <PageHero title={`Study ${c.name} abroad`} crumbs={crumbs} lead={c.summary}><div className="flex flex-wrap gap-3"><ConsultButton course={c.name} /><Link href={`/universities?area=${c.slug}`} className="btn btn-line bg-white">Universities for this subject</Link></div></PageHero>
      <div className="wrap grid gap-14 py-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20 lg:py-24">
        <div className="space-y-14">
          <section><h2 className="h-section mb-5">What you will study</h2><Copy text={c.overview} /></section>
          <section><h2 className="h-section mb-5">Specialisations</h2><ul className="flex flex-wrap gap-x-7 gap-y-2 font-display text-[1.5rem]">{c.specialisations.map((s) => <li key={s}>{s}</li>)}</ul></section>
          <section><h2 className="h-section mb-5">Who it suits</h2><Copy text={c.entryProfile} /><p className="mt-4 text-slate">Offered at {c.levels.map(levelName).join(", ").toLowerCase()} level.</p></section>
          <section><h2 className="h-section mb-5">Where it can lead</h2><ul className="grid gap-x-10 sm:grid-cols-2">{c.careers.map((x) => <li key={x} className="border-b py-3">{x}</li>)}</ul><p className="mt-4 text-slate">These are common directions, not promised outcomes.</p></section>
          <section className="border-l-[4px] border-leaf pl-6"><h2 className="h-sub">Before you commit</h2><p className="mt-2 text-lg">{c.goodToKnow}</p></section>
          {programmes.length > 0 && <section><h2 className="h-section mb-5">Example programmes</h2><ul className="border-t">{programmes.map((p) => <li key={p.id} className="border-b py-4"><Link href={`/universities/${p.slug}`} className="font-semibold hover:text-blue">{p.title}</Link><span className="block text-slate">{[p.university, p.country, levelName(p.level), p.duration].filter(Boolean).join(", ")}</span></li>)}</ul></section>}
        </div>
        <aside className="h-fit rounded-lg bg-sky p-6 lg:sticky lg:top-28 lg:p-8"><h2 className="h-sub">Ask about {c.name}</h2><p className="mb-6 mt-2 text-slate">Tell us where you are now and what you hope to do.</p><EnquiryForm kind="course" course={c.name} subject={c.name} /></aside>
      </div>
      {universities.length > 0 && <section className="wrap pb-24"><h2 className="h-section mb-6">Universities teaching this subject</h2><ul className="border-t">{universities.map((u) => <UniversityRow key={u.id} u={u} />)}</ul></section>}
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
