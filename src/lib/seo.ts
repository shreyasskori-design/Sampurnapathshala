import type { Metadata } from "next";
import { BRAND, SITE_URL } from "./site";

export function pageMeta(path: string, title: string, description: string, extra: { image?: string | null; type?: "article"; noindex?: boolean } = {}): Metadata {
  const clean = description.replace(/\s+/g, " ").trim();
  const text = clean.length > 158 ? `${clean.slice(0, 155).replace(/\s+\S*$/, "")}...` : clean;
  // Search results cut titles at about 60 characters, so a long title goes without the brand name.
  const full = `${title} | ${BRAND}`.length > 65 ? { absolute: title } : title;
  const images = [extra.image || "/brand/share.png"];
  return {
    title: full, description: text, alternates: { canonical: path },
    openGraph: { title, description: text, url: path, type: extra.type ?? "website", siteName: BRAND, locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description: text, images },
    ...(extra.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
export const breadcrumbLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", href: "/" }, ...items].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href === "/" ? "" : c.href}` })),
});
export const faqLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
