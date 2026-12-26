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
/** The longest wording that still fits in a search result. */
export const universityTitle = (name: string) =>
  [`${name}: courses, fees and entry for Indian students`, `${name}: fees and entry for Indian students`, `${name}: courses, fees and entry`].find((t) => t.length <= 62) ?? name;
/** Opening hours for search engines, read from text such as "10 am to 6 pm, every day". Other wording is left out rather than guessed. */
export function openingHoursLd(hours: string) {
  const m = /^(\d{1,2}) am to (\d{1,2}) pm, every day$/i.exec(hours.trim());
  if (!m) return {};
  const time = (h: number) => `${String(h).padStart(2, "0")}:00`;
  return { openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: time(Number(m[1]) % 12), closes: time((Number(m[2]) % 12) + 12) } };
}
export const breadcrumbLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", href: "/" }, ...items].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href === "/" ? "" : c.href}` })),
});
export const faqLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
