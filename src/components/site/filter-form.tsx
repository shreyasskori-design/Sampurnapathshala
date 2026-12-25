"use client";
import { SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { areas, levels, months, relationships } from "@/lib/site";

type Values = Partial<Record<string, string>>;
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-[.95rem] font-semibold">{label}</span>{children}</label>;
}

/** An ordinary GET form, so every search has its own address and works without JavaScript. */
export function FilterForm({ values, countries, cities, currencies }: { values: Values; countries: { slug: string; name: string }[]; cities: { city: string; country: string }[]; currencies: string[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [country, setCountry] = useState(values.country ?? "");
  const [open, setOpen] = useState(false);
  const active = Object.keys(values).filter((k) => k !== "page").length;
  const apply = () => { if (matchMedia("(min-width: 1024px)").matches) form.current?.requestSubmit(); };
  const list = [...new Set(cities.filter((c) => !country || c.country === country).map((c) => c.city))];
  const options = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => <option key={k} value={k}>{v}</option>);
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="filters" className="btn btn-line w-full lg:hidden"><SlidersHorizontal size={18} aria-hidden="true" />Search and filters{active ? ` (${active})` : ""}</button>
      <Form ref={form} id="filters" action="/universities" scroll={false} role="search" aria-label="Universities" className={`${open ? "mt-5" : "hidden"} space-y-5 lg:sticky lg:top-28 lg:mt-0 lg:block`}
        onSubmit={(e) => { for (const el of Array.from(e.currentTarget.elements) as HTMLInputElement[]) if (el.name && !el.value) el.disabled = true; }}>
        <Field label="Name, city or subject"><input name="q" type="search" defaultValue={values.q} className="field" /></Field>
        <Field label="Country"><select name="country" className="field" value={country} onChange={(e) => { setCountry(e.target.value); const city = form.current?.elements.namedItem("city") as HTMLSelectElement | null; if (city) city.value = ""; queueMicrotask(apply); }}><option value="">Any</option>{countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
        <Field label="City"><select name="city" className="field" defaultValue={values.city ?? ""} onChange={apply}><option value="">Any</option>{list.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Subject"><select name="area" className="field" defaultValue={values.area ?? ""} onChange={apply}><option value="">Any</option>{options(areas)}</select></Field>
        <Field label="Degree level"><select name="level" className="field" defaultValue={values.level ?? ""} onChange={apply}><option value="">Any</option>{options(levels)}</select></Field>
        <Field label="Intake"><select name="intake" className="field" defaultValue={values.intake ?? ""} onChange={apply}><option value="">Any</option>{months.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <fieldset><legend className="mb-1.5 text-[.95rem] font-semibold">Yearly tuition from, at most</legend>
          <div className="grid grid-cols-[6.2rem_1fr] gap-2">
            <select name="currency" aria-label="Currency" className="field px-2" defaultValue={values.currency ?? ""}><option value="">Currency</option>{currencies.map((c) => <option key={c}>{c}</option>)}</select>
            <input name="maxFee" type="number" min={0} step={500} inputMode="numeric" aria-label="Highest yearly tuition" placeholder="25000" className="field" defaultValue={values.maxFee} />
          </div>
          <p className="mt-1.5 text-sm text-slate">Choose a currency too. We do not convert between currencies.</p>
        </fieldset>
        <Field label="Relationship"><select name="status" className="field" defaultValue={values.status ?? ""} onChange={apply}><option value="">Any</option>{Object.entries(relationships).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
        <div className="flex items-center gap-4"><button className="btn btn-primary flex-1">Search</button>{active > 0 && <Link href="/universities" scroll={false} className="link font-semibold text-blue">Clear</Link>}</div>
      </Form>
    </div>
  );
}
