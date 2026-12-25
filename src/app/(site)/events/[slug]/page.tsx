import { notFound } from "next/navigation";
import { RegistrationForm } from "@/components/forms/small-forms";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/markdown";
import { getEvent } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { SITE_URL, formatDateTime } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const e = await getEvent((await params).slug);
  return e ? pageMeta(`/events/${e.slug}`, e.title, e.summary, { noindex: e.isDemo }) : {};
}

export default async function EventPage({ params }: Props) {
  const e = await getEvent((await params).slug);
  if (!e) notFound();
  const over = e.startsAt < new Date();
  const crumbs = [{ name: "Events", href: "/events" }, { name: e.title, href: `/events/${e.slug}` }];
  const state = e.isDemo ? "This is a sample listing, so registration is closed. Real events take registrations here." : over ? "This event has finished." : e.full ? "This event is full. Send us an enquiry and we will tell you about the next one." : null;
  return (
    <>
      <PageHero title={e.title} crumbs={crumbs} lead={e.summary}>{e.isDemo && <span className="rounded bg-gold/30 px-2.5 py-1 font-semibold">Sample listing</span>}</PageHero>
      <div className="wrap grid gap-14 py-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <dl className="mb-10 border-t">{([["When", e.isDemo ? "Date to be announced" : formatDateTime(e.startsAt)], ["Until", !e.isDemo && e.endsAt ? formatDateTime(e.endsAt) : ""], ["Where", e.mode === "online" ? "Online. The joining link is sent to registered students." : e.location], ["Type", e.kind]] as const).map(([k, v]) => v && <div key={k} className="grid grid-cols-[6rem_1fr] border-b py-3.5"><dt className="text-slate">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          <Markdown>{e.body}</Markdown>
        </div>
        <section aria-labelledby="register"><h2 id="register" className="h-section mb-6">Register</h2>{state ? <p className="rounded-lg bg-ivory p-6">{state}</p> : <RegistrationForm eventId={e.id} />}</section>
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
      {!e.isDemo && <JsonLd data={{ "@context": "https://schema.org", "@type": "Event", name: e.title, description: e.summary, startDate: e.startsAt.toISOString(), ...(e.endsAt ? { endDate: e.endsAt.toISOString() } : {}), eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: `https://schema.org/${e.mode === "online" ? "Online" : "Offline"}EventAttendanceMode`, location: e.mode === "online" ? { "@type": "VirtualLocation", url: `${SITE_URL}/events/${e.slug}` } : { "@type": "Place", name: e.location, address: e.location }, organizer: { "@id": `${SITE_URL}/#organisation` } }} />}
    </>
  );
}
