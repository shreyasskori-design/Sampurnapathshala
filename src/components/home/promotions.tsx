import Image from "next/image";
import Link from "next/link";

type Promo = { id: number; title: string; body: string; linkLabel: string; linkUrl: string; imageUrl: string | null };

/** Promotions written in Admin > Banners. Nothing is drawn while none is running. */
export function Promotions({ items }: { items: Promo[] }) {
  if (!items.length) return null;
  return (
    <section aria-label="Current offers and news" className={`wrap grid gap-5 pt-14 lg:pt-20 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
      {items.map((p) => (
        <article key={p.id} className={`on-navy grid overflow-hidden rounded-lg ${p.imageUrl ? "sm:grid-cols-[1.5fr_1fr]" : ""}`}>
          <div className="p-7 lg:p-10">
            <h2 className="text-[clamp(1.6rem,2.6vw,2.3rem)]">{p.title}</h2>
            {p.body && <p className="mt-3 max-w-xl whitespace-pre-line text-[#c4d3e2]">{p.body}</p>}
            {p.linkUrl && <Link href={p.linkUrl} className="btn btn-leaf mt-6">{p.linkLabel}</Link>}
          </div>
          {p.imageUrl && <div className="relative min-h-56"><Image src={p.imageUrl} alt="" fill sizes="(min-width: 1024px) 28rem, 92vw" className="object-cover" /></div>}
        </article>
      ))}
    </section>
  );
}
