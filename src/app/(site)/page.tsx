import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import type { CSSProperties } from "react";
import { NewsletterForm } from "@/components/forms/small-forms";
import { DestinationIndex } from "@/components/home/destination-index";
import { Globe } from "@/components/home/globe";
import { ArticleItem, ScholarshipItem, Story, UniversityRow } from "@/components/site/cards";
import { ConsultButton } from "@/components/site/consult";
import { JourneyPreview } from "@/components/site/journey";
import { RisingText } from "@/components/ui/bits";
import { totalSteps } from "@/content/journey";
import { listArticles, listCountries, listCourses, listEvents, listScholarships, listTestimonials, listUniversities, universityFacets } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { areas, formatDateTime } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const promises = [
  ["An honest reading first", "We tell you how your marks, gaps and budget are likely to be read, even when the answer is not the one you hoped for."],
  ["Sources you can open", "Visa and work rules on this site link to the official page and show the date we checked it."],
  ["Clear about who does what", "Every step says whether we do it, guide you through it, or refer you to an outside provider."],
  ["Your words, your documents", "We give feedback on your statement. We never write a false one, and we never submit a paper that is not genuine."],
] as const;

export default async function Home() {
  const [countries, courses, universities, facets, scholarships, stories, articles, events, { home }] = await Promise.all([
    listCountries(), listCourses(), listUniversities({}, 5), universityFacets(), listScholarships(), listTestimonials(), listArticles(), listEvents(), getSettings(),
  ]);
  const partners = facets.statuses.partner ?? 0;
  const nextEvent = events[0];
  return (
    <>
      <section className="hero">
        <div className="wrap relative lg:min-h-[max(41rem,calc(100svh-5.5rem))] lg:content-center lg:py-14">
          <div className="relative z-10 pt-10 lg:max-w-[52%] lg:pt-0">
            <h1 className="h-hero"><RisingText text={home.headline} /></h1>
            <p className="lead enter mt-6 max-w-[34rem]" style={{ "--d": "420ms" } as CSSProperties}>{home.subline}</p>
            <div className="enter mt-8 flex flex-wrap gap-3" style={{ "--d": "520ms" } as CSSProperties}>
              <Link href="/destinations" className="btn btn-primary">Explore study destinations</Link>
              <ConsultButton className="btn btn-line bg-white" />
            </div>
            <p className="enter mt-6" style={{ "--d": "600ms" } as CSSProperties}><Link href="/universities" className="link font-semibold text-blue">Find your university</Link></p>
          </div>
          <div className="pb-10 lg:pb-0"><Globe stops={countries.map(({ slug, name }) => ({ slug, name }))} /></div>
        </div>
      </section>

      <section className="section wrap">
        <div className="grid items-center gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <p className="reveal font-display text-[clamp(1.7rem,3.4vw,2.95rem)] leading-[1.22]">Studying abroad is hundreds of small decisions. We sit with you and your family in Bengaluru and work through them in the right order.</p>
          <div className="reveal"><figure className="mb-7"><div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src="/images/students.jpg" alt="Three students working together at a table with books and a laptop" fill sizes="(min-width: 1024px) 30rem, 92vw" className="object-cover" /></div><figcaption className="mt-2 text-[.95rem] text-slate">Stock picture. We will add our own students with their permission.</figcaption></figure><p className="text-slate">From the first conversation about marks and money to your first week on campus, one team keeps the whole picture in view.</p><Link href="/about" className="link mt-4 inline-block font-semibold text-blue">How we counsel students</Link></div>
        </div>
      </section>

      {countries.length > 0 && <section className="wrap pb-[clamp(4.5rem,9vw,8.5rem)]" aria-labelledby="destinations">
        <h2 id="destinations" className="h-section mb-10 max-w-[18ch]">Where could you study?</h2>
        <DestinationIndex countries={countries.map(({ slug, name, summary }) => ({ slug, name, summary }))} />
      </section>}

      <section className="section bg-sky" aria-labelledby="find">
        <div className="wrap">
          <h2 id="find" className="h-section max-w-[20ch]">Search by university, city or subject</h2>
          <form action="/universities" role="search" className="mt-8 grid gap-3 rounded-lg bg-white p-3 shadow-[0_24px_60px_-35px_rgb(10_37_64/.5)] md:grid-cols-[1.5fr_1fr_1fr_auto]">
            <input name="q" aria-label="University, city or subject" placeholder="Try “data science” or “Manchester”" className="field" />
            <select name="country" aria-label="Country" className="field"><option value="">Any country</option>{countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
            <select name="area" aria-label="Subject" className="field"><option value="">Any subject</option>{Object.entries(areas).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <button className="btn btn-primary"><Search size={18} aria-hidden="true" />Search</button>
          </form>
          {universities.length > 0 && <>
            <ul className="mt-10 border-t">{universities.map((u) => <UniversityRow key={u.id} u={u} />)}</ul>
            <Link href="/universities" className="link mt-8 inline-block font-semibold text-blue">Browse the full directory</Link>
          </>}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="courses">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div><h2 id="courses" className="h-section">Start from what you enjoy</h2><p className="mt-5 text-slate">Each subject page explains what you study, who it suits, and what to check before you commit.</p><Link href="/courses" className="link mt-5 inline-block font-semibold text-blue">See all subjects by level</Link></div>
          <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-3">
            {courses.map((c) => <li key={c.slug}><Link href={`/courses/${c.slug}`} className="font-display text-[clamp(1.45rem,2.6vw,2.2rem)] leading-tight transition-colors hover:text-blue">{c.name}</Link></li>)}
          </ul>
        </div>
      </section>

      <section className="on-navy section overflow-clip" aria-labelledby="journey">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div><h2 id="journey" className="h-section max-w-[20ch]">{totalSteps} steps, five phases, one team beside you</h2></div>
            <Link href="/journey" className="btn btn-line">See every step</Link>
          </div>
          <JourneyPreview />
        </div>
      </section>

      <section className="section wrap" aria-labelledby="why">
        <h2 id="why" className="h-section max-w-[16ch]">Why Sampurna Pathshala?</h2>
        <dl className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {promises.map(([title, text], i) => <div key={title} className={`reveal ${i % 2 ? "md:mt-14" : ""}`}><dt className="h-sub font-display">{title}</dt><dd className="mt-3 max-w-md text-slate">{text}</dd></div>)}
        </dl>
      </section>

      {scholarships.length > 0 && (
        <section className="section bg-ivory" aria-labelledby="scholarships">
          <div className="wrap">
            <h2 id="scholarships" className="h-section max-w-[18ch]">Funding worth applying for</h2>
            <p className="lead mt-4 max-w-2xl">Real awards with their official links. Each has its own rules, and none is guaranteed.</p>
            <ul className="mt-8 border-t">{scholarships.slice(0, 3).map((s) => <ScholarshipItem key={s.id} s={s} />)}</ul>
            <Link href="/scholarships" className="link mt-8 inline-block font-semibold text-blue">All scholarships and funding guidance</Link>
          </div>
        </section>
      )}

      <section className="section wrap" aria-labelledby="partners">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <h2 id="partners" className="h-section">A partnership means a signed agreement</h2>
          <div>
            <p className="lead">We label every university in our directory. “Official partner” appears only after an agreement with Sampurna Pathshala has been verified. All others are listed because we can guide you in applying to them.</p>
            <ul className="mt-7 border-t">
              <li className="border-b"><Link href="/universities?status=partner" className="flex justify-between gap-4 py-4 hover:text-blue"><span className="font-semibold">Official partner universities</span><span>{partners || "None listed yet"}</span></Link></li>
              <li className="border-b"><Link href="/universities?status=guidance" className="flex justify-between gap-4 py-4 hover:text-blue"><span className="font-semibold">Available for student guidance</span><span>{facets.statuses.guidance ?? 0}</span></Link></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section bg-sky" aria-labelledby="stories">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-5"><h2 id="stories" className="h-section">Student stories</h2><Link href="/student-stories" className="link font-semibold text-blue">Read student stories</Link></div>
          {stories.some((s) => s.isDemo) && <p className="mt-4 max-w-2xl text-slate">We are collecting stories and written permissions from students. Until then, these samples show where they will go.</p>}
          <ul className="mt-10 grid gap-10 md:grid-cols-3">{stories.slice(0, 3).map((s) => <li key={s.id} className="border-t-2 border-navy pt-6"><Story s={s} /></li>)}</ul>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="insights">
        <div className="grid gap-14 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
          <div>
            <h2 id="insights" className="h-section mb-10">Read before you decide</h2>
            {articles[0] && <ArticleItem a={articles[0]} />}
            <div className="mt-10 grid gap-10 border-t pt-10 sm:grid-cols-2">{articles.slice(1, 3).map((a) => <ArticleItem key={a.slug} a={a} />)}</div>
            <Link href="/blog" className="link mt-10 inline-block font-semibold text-blue">All guides</Link>
          </div>
          <aside aria-labelledby="events" className="h-fit rounded-lg bg-navy p-7 text-white on-navy lg:p-9">
            <h2 id="events" className="h-sub">Events and webinars</h2>
            {nextEvent ? <>
              {nextEvent.isDemo && <p className="mt-4 w-fit rounded bg-gold px-2 py-0.5 text-sm font-semibold text-navy">Sample listing</p>}
              <p className="mt-4 text-[#c4d3e2]">{nextEvent.isDemo ? "Date to be announced" : formatDateTime(nextEvent.startsAt)}</p>
              <h3 className="mt-1 text-2xl leading-tight">{nextEvent.title}</h3><p className="mt-3 text-[#c4d3e2]">{nextEvent.summary}</p>
              <Link href={`/events/${nextEvent.slug}`} className="btn btn-leaf mt-6">See the details</Link>
            </> : <><p className="mt-4 text-[#c4d3e2]">No sessions are scheduled right now. Subscribe below and we will tell you about the next one.</p><Link href="/events" className="btn btn-line mt-6">Events page</Link></>}
          </aside>
        </div>
      </section>

      <section className="relative overflow-clip bg-leaf py-16 lg:py-24" aria-labelledby="talk">
        <div className="wrap flex flex-wrap items-center justify-between gap-8">
          <div><h2 id="talk" className="h-section max-w-[20ch]">Your first conversation costs nothing</h2><p className="mt-4 max-w-xl text-lg">Tell us where you are today. We will tell you what is realistic, and what to do next.</p></div>
          <ConsultButton className="btn bg-navy px-8 text-lg text-white hover:bg-deep" />
        </div>
      </section>

      <section className="section bg-sky" aria-labelledby="newsletter">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div><h2 id="newsletter" className="h-section">Your Future Has No Borders.</h2><p className="lead mt-5">Get the latest university updates, scholarship opportunities, international admission deadlines and study abroad insights.</p></div>
          <NewsletterForm destinations={countries.map((c) => c.name)} />
        </div>
      </section>
    </>
  );
}
