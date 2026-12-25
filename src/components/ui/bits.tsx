import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import shapes from "@/content/shapes.json";
import { places } from "@/content/geo";

/** Headline whose words rise into place. The full text is in the HTML from the start. */
export function RisingText({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <span className="rise" aria-label={text} role="text">
      {text.split(" ").map((word, i) => (
        <Fragment key={i}><span aria-hidden="true"><span style={{ "--i": i + from } as CSSProperties}>{word}</span></span>{" "}</Fragment>
      ))}
    </span>
  );
}

/** Country outline drawn from Natural Earth data, tinted with CSS. */
export function CountryShape({ slug, className = "", marker = false }: { slug: string; className?: string; marker?: boolean }) {
  const shape = (shapes as Record<string, { x: number; y: number }>)[slug];
  if (!shape) return null;
  const mask = `url(/shapes/${slug}.svg) center / contain no-repeat`;
  return (
    <span aria-hidden="true" className={`relative block aspect-square ${className}`}>
      <span className="absolute inset-0 bg-[linear-gradient(115deg,var(--color-deep),var(--color-blue))]" style={{ mask, WebkitMask: mask }} />
      {marker && (
        <span className="absolute flex items-center gap-2 text-sm font-semibold" style={{ left: `${shape.x}%`, top: `${shape.y}%` }}>
          <span className="-ml-1.5 -mt-1.5 block size-3 self-start rounded-full bg-leaf ring-4 ring-leaf/35" />
          <span className="-mt-4 rounded bg-white/90 px-1.5 text-navy">{places[slug]?.city}</span>
        </span>
      )}
    </span>
  );
}

export type Crumb = { name: string; href: string };
export function Breadcrumbs({ items, onNavy = false }: { items: Crumb[]; onNavy?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap gap-x-2 text-[.95rem] ${onNavy ? "text-[#c4d3e2]" : "text-slate"}`}>
        <li><Link href="/" className="hover:underline">Home</Link></li>
        {items.map((c, i) => (
          <li key={c.href} className="flex gap-2">
            <span aria-hidden="true">/</span>
            {i === items.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href} className="hover:underline">{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The long tapering stroke from the logo, used as the site's one recurring flourish. */
export function Swoosh({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 120" className={className} aria-hidden="true" fill="none">
      <path className="draw-scroll" pathLength={1} d="M4 112C120 116 300 98 596 6" stroke="var(--color-leaf)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function PageHero({ title, lead, crumbs, children, aside }: { title: string; lead?: ReactNode; crumbs: Crumb[]; children?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="relative overflow-clip bg-[linear-gradient(180deg,#fff,var(--color-sky))]">
      <div className={`wrap grid items-end gap-10 pb-14 pt-10 md:pb-20 md:pt-14 ${aside ? "lg:grid-cols-[1.35fr_1fr]" : ""}`}>
        <div>
          <Breadcrumbs items={crumbs} />
          <h1 className="h-page mt-7 max-w-[17ch]"><RisingText text={title} /></h1>
          {lead && <div className="lead enter mt-6 max-w-[58ch]" style={{ "--d": "250ms" } as CSSProperties}>{lead}</div>}
          {children && <div className="enter mt-8" style={{ "--d": "350ms" } as CSSProperties}>{children}</div>}
        </div>
        {aside}
      </div>
    </div>
  );
}

/** Text from the database: blank lines split paragraphs, and lines starting with "- " become a list. */
export function Copy({ text, fallback = "Our counsellors will confirm this with you for your course and intake." }: { text: string | null | undefined; fallback?: string }) {
  if (!text?.trim()) return <p className="text-slate">{fallback}</p>;
  return (
    <div className="prose">
      {text.trim().split(/\n\s*\n/).map((block, i) => {
        const lines = block.split("\n");
        return lines.every((l) => l.startsWith("- ")) ? <ul key={i}>{lines.map((l) => <li key={l}>{l.slice(2)}</li>)}</ul> : <p key={i}>{block}</p>;
      })}
    </div>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
