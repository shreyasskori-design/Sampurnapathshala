import { ArrowUpRight, Plus } from "lucide-react";
import type { Faq, Source } from "@/db/schema";
import { formatDate } from "@/lib/site";
import { JsonLd } from "../ui/bits";
import { faqLd } from "@/lib/seo";
import { ConsultButton } from "./consult";

export function Faqs({ items }: { items: Faq[] }) {
  return (
    <div className="border-t">
      {items.map((f) => (
        <details key={f.q} className="group border-b">
          <summary className="flex list-none items-center justify-between gap-6 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">{f.q}<Plus aria-hidden="true" className="shrink-0 transition-transform duration-300 group-open:rotate-45" /></summary>
          <p className="max-w-[65ch] pb-6 text-slate">{f.a}</p>
        </details>
      ))}
      <JsonLd data={faqLd(items)} />
    </div>
  );
}

export function Sources({ items, checkedOn }: { items: Source[]; checkedOn?: string | null }) {
  if (!items.length) return null;
  return (
    <aside aria-label="Sources" className="rounded-lg bg-ivory p-6 text-[.97rem]">
      <h2 className="text-xl">Sources{checkedOn && <span className="ml-3 font-sans text-[.95rem] text-slate">Last checked {formatDate(checkedOn)}</span>}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((s) => <li key={s.url + s.label}><a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue underline underline-offset-2">{s.label}<ArrowUpRight size={15} aria-hidden="true" className="ml-0.5 inline" /></a>{s.checkedOn && s.checkedOn !== checkedOn && <span className="text-slate">, checked {formatDate(s.checkedOn)}</span>}</li>)}
      </ul>
    </aside>
  );
}

export function CallToAction({ title = "Talk it through with a counsellor", text = "Our service is free for students. Bring your marks, your questions and your family.", ...prefill }: { title?: string; text?: string; destination?: string; course?: string; subject?: string }) {
  return (
    <section className="bg-leaf py-14 lg:py-20">
      <div className="wrap flex flex-wrap items-center justify-between gap-8">
        <div><h2 className="h-section max-w-[22ch]">{title}</h2><p className="mt-3 max-w-xl text-lg">{text}</p></div>
        <ConsultButton className="btn bg-navy px-8 text-lg text-white hover:bg-deep" {...prefill} />
      </div>
    </section>
  );
}

/** Section menu that stays beside long pages on wide screens. */
export function OnThisPage({ items }: { items: [id: string, label: string][] }) {
  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <ul className="sticky top-32 space-y-1 border-l text-[.98rem]">
        {items.map(([id, label]) => <li key={id}><a href={`#${id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-5 text-slate transition-colors hover:border-leafink hover:text-navy">{label}</a></li>)}
      </ul>
    </nav>
  );
}
