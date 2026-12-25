"use client";
import Link from "next/link";
import { useState } from "react";
import { CountryShape } from "@/components/ui/bits";
import { distanceFromHome, places } from "@/content/geo";

/** A country index where the outline on the left follows the name under the pointer or keyboard. */
export function DestinationIndex({ countries }: { countries: { slug: string; name: string; summary: string }[] }) {
  const [active, setActive] = useState(0);
  const current = countries[active];
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
      <div className="hidden lg:block">
        <div className="sticky top-32">
          <div key={current.slug} className="enter mx-auto max-w-[27rem]"><CountryShape slug={current.slug} marker /></div>
          <p className="mt-6 max-w-md text-slate">{current.summary}</p>
        </div>
      </div>
      <ul className="border-t">
        {countries.map((c, i) => (
          <li key={c.slug} className="border-b">
            <Link href={`/destinations/${c.slug}`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-4 lg:py-[1.05rem]">
              <span className={`font-display text-[1.75rem] leading-tight transition-[transform,color] duration-300 lg:text-[2.35rem] ${i === active ? "lg:translate-x-3 lg:text-blue" : ""}`}>{c.name}</span>
              <span className="hidden text-slate sm:block lg:block">{places[c.slug] ? `${distanceFromHome(places[c.slug]).toLocaleString("en-IN")} km` : ""}</span>
              <CountryShape slug={c.slug} className="w-12 sm:hidden" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
