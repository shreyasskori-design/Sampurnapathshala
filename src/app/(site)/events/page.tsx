import Link from "next/link";
import { ConsultButton } from "@/components/site/consult";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listEvents } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { formatDate, formatDateTime } from "@/lib/site";

export const metadata = pageMeta("/events", "Events and webinars", "University webinars, education fairs, admission workshops and scholarship sessions for students planning to study abroad.");
const crumbs = [{ name: "Events", href: "/events" }];

export default async function Events() {
  const [upcoming, past] = await Promise.all([listEvents(), listEvents(true)]);
  const real = upcoming.filter((e) => !e.isDemo);
  const shown = real.length ? real : upcoming;
  return (
    <>
      <PageHero title="Events and webinars" crumbs={crumbs} lead="University webinars, counselling days, admission workshops and scholarship sessions. Register online in under a minute." />
      <div className="wrap py-14 lg:py-20">
        {shown.length ? <ul className="border-t">{shown.map((e) => (
          <li key={e.id} className="group relative grid gap-3 border-b py-8 md:grid-cols-[14rem_1fr_auto] md:gap-10">
            <p className="text-slate">{e.isDemo ? <span className="rounded bg-gold/25 px-2 py-0.5 text-sm font-semibold text-navy">Sample listing</span> : <time dateTime={e.startsAt.toISOString()} className="font-semibold text-navy">{formatDateTime(e.startsAt)}</time>}<span className="mt-1.5 block">{e.kind}, {e.mode === "online" ? "online" : e.location}</span></p>
            <div><h2 className="h-sub leading-tight"><Link href={`/events/${e.slug}`} className="after:absolute after:inset-0 group-hover:text-blue">{e.title}</Link></h2><p className="mt-2 max-w-2xl text-slate">{e.summary}</p></div>
          </li>))}</ul> : <div><h2 className="h-sub">No sessions are scheduled right now</h2><p className="mt-3 max-w-xl text-slate">Subscribe to our newsletter on the home page and we will write when the next one is announced. You can also speak to a counsellor any day.</p><ConsultButton className="btn btn-primary mt-6" /></div>}
        {past.some((e) => !e.isDemo) && <section className="mt-20"><h2 className="h-section mb-6">Past events</h2><ul className="border-t">{past.filter((e) => !e.isDemo).map((e) => <li key={e.id} className="flex flex-wrap justify-between gap-3 border-b py-4"><Link href={`/events/${e.slug}`} className="font-semibold hover:text-blue">{e.title}</Link><span className="text-slate">{formatDate(e.startsAt)}</span></li>)}</ul></section>}
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
