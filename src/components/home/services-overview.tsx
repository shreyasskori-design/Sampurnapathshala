import Link from "next/link";
import { serviceStages } from "@/lib/site";

type Item = { slug: string; name: string; stage: keyof typeof serviceStages; delivery: "own" | "partners" };

/** Every service at a glance, in the order a student needs it. */
export function ServicesOverview({ services, heading, text }: { services: Item[]; heading: string; text: string }) {
  if (!services.length) return null;
  return (
    <section className="section bg-ivory" aria-labelledby="services">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="lg:sticky lg:top-36 lg:self-start">
          <h2 id="services" className="h-section max-w-[16ch]">{heading}</h2>
          <p className="lead mt-6 max-w-xl">{text}</p>
          <Link href="/services" className="btn btn-primary mt-8">See what each service includes</Link>
        </div>
        <ol className="border-t border-[#b9cbdb]">
          {(Object.keys(serviceStages) as Item["stage"][]).map((stage) => {
            const items = services.filter((s) => s.stage === stage);
            return items.length > 0 && (
              <li key={stage} className="reveal grid gap-x-8 gap-y-3 border-b border-[#b9cbdb] py-6 sm:grid-cols-[9rem_1fr]">
                <h3 className="text-[1.7rem] leading-tight">{serviceStages[stage].name}</h3>
                <ul className="space-y-1">{items.map((s) => <li key={s.slug}><Link href={`/services#${s.slug}`} className="block py-1 text-[1.1rem] font-medium hover:text-blue">{s.name}</Link></li>)}</ul>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
