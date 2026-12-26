import Image from "next/image";
import Link from "next/link";
import { CallToAction } from "@/components/site/parts";
import { CountryShape, JsonLd, PageHero } from "@/components/ui/bits";
import { distanceFromHome, places } from "@/content/geo";
import { listCountries } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/destinations", "Study destinations for Indian students", "Compare countries for study abroad from India: education system, fees, living costs, visa and post-study work rules, each with official sources and dates.");
const crumbs = [{ name: "Destinations", href: "/destinations" }];

export default async function Destinations() {
  const countries = await listCountries();
  return (
    <>
      <PageHero title="Study destinations" crumbs={crumbs} lead="Every country page covers how the system works, what it costs, what the visa asks for and where we checked the facts." />
      <ul className="wrap grid gap-x-14 pb-24 pt-6 md:grid-cols-2">
        {countries.map((c) => (
          <li key={c.slug} className="border-b">
            <Link href={`/destinations/${c.slug}`} className="group grid grid-cols-[6.5rem_1fr] items-center gap-6 py-8 sm:grid-cols-[9rem_1fr] sm:gap-9">
              {c.imageUrl
                ? <span className="relative block aspect-square overflow-hidden rounded-lg"><Image src={c.imageUrl} alt="" fill sizes="(min-width: 640px) 9rem, 6.5rem" className="object-cover transition-transform duration-500 group-hover:scale-105" /></span>
                : <CountryShape slug={c.slug} className="transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-105" />}
              <span>
                <span className="font-display text-[1.9rem] leading-tight transition-colors group-hover:text-blue">{c.name}</span>
                <span className="mt-2 block text-slate">{c.summary}</span>
                <span className="mt-3 block text-[.95rem] text-slate">{[places[c.slug] && `${distanceFromHome(places[c.slug]).toLocaleString("en-IN")} km from Bengaluru`, c.universities ? `${c.universities} ${c.universities === 1 ? "university" : "universities"} in our directory` : ""].filter(Boolean).join(", ")}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <CallToAction title="Torn between two countries?" text="We will put both side by side with your marks and your budget. Our service is free for students." />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
