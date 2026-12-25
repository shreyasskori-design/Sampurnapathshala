import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { listArticles, listScholarships, listTestimonials, UniversityCardData } from "@/lib/queries";
import { readingMinutes } from "@/lib/queries";
import { areaName, formatDate, formatFees, levelName, relationships } from "@/lib/site";
import { ConsultButton } from "./consult";

/** One university per row. Reads like a departures board, scans faster than a wall of cards. */
export function UniversityRow({ u }: { u: UniversityCardData }) {
  const fee = formatFees(u);
  return (
    <li className="group relative grid gap-x-8 gap-y-3 border-b py-6 transition-colors hover:bg-[linear-gradient(90deg,transparent,var(--color-sky)_12%,var(--color-sky)_88%,transparent)] md:grid-cols-[1.4fr_1fr_1.25fr_auto] md:items-center">
      <div>
        <h3 className="h-sub leading-tight"><Link href={`/universities/${u.slug}`} className="after:absolute after:inset-0">{u.name}</Link></h3>
        <p className="mt-1 text-slate">{[u.city, u.country].filter(Boolean).join(", ")}</p>
        <span className={`tag mt-2.5 ${u.relationship === "partner" ? "bg-leaf text-navy" : ""}`}>{relationships[u.relationship].label}</span>
      </div>
      <p className="text-[.98rem] text-slate"><span className="block font-semibold text-navy">{u.levels.map(levelName).join(", ") || "Levels on request"}</span>{u.areas.slice(0, 3).map(areaName).join(", ")}{u.areas.length > 3 ? ` and ${u.areas.length - 3} more` : ""}</p>
      <p className="text-[.98rem] text-slate"><span className="block font-semibold text-navy">{fee ?? "Fee: confirm with a counsellor"}</span>{fee && u.tuitionNote && <span className="line-clamp-2">{u.tuitionNote}</span>}{u.intakes.length ? `Starts in ${u.intakes.join(", ")}` : "Ask us about intakes"}</p>
      <ArrowUpRight aria-hidden="true" className="hidden transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 md:block" />
    </li>
  );
}

export function ArticleItem({ a, large = false }: { a: Awaited<ReturnType<typeof listArticles>>[number]; large?: boolean }) {
  return (
    <article className="group relative">
      {a.imageUrl && <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-lg"><Image src={a.imageUrl} alt="" fill sizes="(min-width: 768px) 45vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" /></div>}
      <p className="text-[.95rem] text-slate">{a.category}, {readingMinutes(a.words)} min read</p>
      <h3 className={`mt-2 leading-tight ${large ? "h-section" : "h-sub"}`}><Link href={`/blog/${a.slug}`} className="after:absolute after:inset-0"><span className="bg-[linear-gradient(var(--color-leafink),var(--color-leafink))] bg-[length:0_2px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">{a.title}</span></Link></h3>
      <p className="mt-3 text-slate">{a.excerpt}</p>
    </article>
  );
}

type Scholarship = Awaited<ReturnType<typeof listScholarships>>[number];
export function ScholarshipItem({ s }: { s: Scholarship }) {
  return (
    <li className="grid gap-x-10 gap-y-3 border-b py-7 md:grid-cols-[1.4fr_1fr_auto]">
      <div>
        <h3 className="h-sub leading-tight">{s.name}</h3>
        <p className="mt-1 text-slate">{[s.provider, s.country].filter(Boolean).join(", ")}</p>
        <p className="mt-3">{s.eligibility}</p>
      </div>
      <dl className="space-y-2 border-l-[3px] border-gold pl-5 text-[1rem]">
        {([["Value", s.amount], ["Level", s.level && levelName(s.level)], ["Deadline", s.deadline]] as const).map(([k, v]) => v && <div key={k}><dt className="text-sm text-slate">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      <div className="flex flex-col items-start gap-3 md:items-end">
        {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">Official page<span className="sr-only"> for {s.name}</span> <ArrowUpRight size={16} aria-hidden="true" /></a>}
        <ConsultButton className="link font-semibold text-blue" subject={`Scholarship: ${s.name}`} destination={s.country ?? ""}>Ask us about this</ConsultButton>
        {s.checkedOn && <p className="text-sm text-slate">Checked {formatDate(s.checkedOn)}</p>}
      </div>
    </li>
  );
}

type Testimonial = Awaited<ReturnType<typeof listTestimonials>>[number];
const youtubeId = (url: string) => /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(url)?.[1];
export function Story({ s }: { s: Testimonial }) {
  const video = youtubeId(s.videoUrl);
  return (
    <figure className="flex h-full flex-col">
      {s.isDemo && <p className="mb-4 w-fit rounded bg-gold/25 px-2 py-0.5 text-sm font-semibold">Sample, not a real student</p>}
      <blockquote className="font-display text-[1.45rem] leading-snug">{s.quote}</blockquote>
      {s.story && <p className="mt-4 whitespace-pre-line text-slate">{s.story}</p>}
      {video && <iframe title={`Video from ${s.name}`} src={`https://www.youtube-nocookie.com/embed/${video}`} loading="lazy" allowFullScreen className="mt-5 aspect-video w-full rounded-lg border-0" />}
      <figcaption className="mt-auto flex items-center gap-4 pt-6">
        {s.photoUrl ? <Image src={s.photoUrl} alt="" width={56} height={56} className="size-14 rounded-full object-cover" /> : <span aria-hidden="true" className="block size-14 shrink-0 rounded-full border-2 border-dashed border-line" />}
        <span><strong className="block font-semibold">{s.name}</strong><span className="text-slate">{[s.course, s.university, s.destination].filter(Boolean).join(", ")}</span></span>
      </figcaption>
    </figure>
  );
}
