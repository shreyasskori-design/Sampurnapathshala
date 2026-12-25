import { Phone, MessageCircle, CalendarCheck } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { Analytics, PageCounter, SmoothScroll } from "@/components/site/client-extras";
import { ConsultButton, ConsultProvider } from "@/components/site/consult";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/ui/bits";
import { listCountries } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { BRAND, COMPANY_NAME, SITE_URL, telHref, waHref } from "@/lib/site";

// Pages are rendered per request because the security policy uses a fresh nonce. Data comes from the cache.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [countries, settings, head] = await Promise.all([listCountries(), getSettings(), headers()]);
  const { company, home, popup } = settings;
  const nav = countries.map(({ slug, name, capital }) => ({ slug, name, capital }));
  const social = [company.instagram, company.facebook, company.linkedin, company.youtube].filter(Boolean);
  return (
    <ConsultProvider destinations={countries.map((c) => c.name)} popup={popup}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-navy focus:px-4 focus:py-3 focus:text-white">Skip to content</a>
      {home.announcement && <div className="bg-navy px-5 py-2.5 text-center text-[.97rem] text-white">{home.announcementLink.startsWith("/") ? <Link href={home.announcementLink} className="underline underline-offset-4">{home.announcement}</Link> : home.announcement}</div>}
      <Header countries={nav} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer countries={nav} company={company} />
      <div className={`fixed inset-x-0 bottom-0 z-30 grid border-t bg-white pb-[env(safe-area-inset-bottom)] text-sm font-semibold lg:hidden ${company.whatsappConfirmed ? "grid-cols-3" : "grid-cols-2"}`}>
        <a href={telHref(company.phone)} className="flex min-h-14 items-center justify-center gap-2"><Phone size={19} aria-hidden="true" />Call</a>
        {company.whatsappConfirmed && <a href={waHref(company.whatsapp, "Hello, I would like to ask about studying abroad.")} className="flex min-h-14 items-center justify-center gap-2 border-l"><MessageCircle size={19} aria-hidden="true" />WhatsApp</a>}
        <ConsultButton className="flex min-h-14 items-center justify-center gap-2 bg-blue text-white"><CalendarCheck size={19} aria-hidden="true" />Book free</ConsultButton>
      </div>
      <SmoothScroll />
      <PageCounter />
      <Analytics id={process.env.NEXT_PUBLIC_GA_ID} nonce={head.get("x-nonce") ?? undefined} />
      <JsonLd data={{
        "@context": "https://schema.org", "@graph": [
          { "@type": ["EducationalOrganization", "LocalBusiness"], "@id": `${SITE_URL}/#organisation`, name: BRAND, legalName: COMPANY_NAME, url: SITE_URL, logo: `${SITE_URL}/brand/icon-512.png`, image: `${SITE_URL}/brand/share.png`,
            telephone: company.phone, email: company.email, areaServed: "IN", ...(social.length ? { sameAs: social } : {}),
            address: { "@type": "PostalAddress", streetAddress: company.addressLine, addressLocality: company.city, addressRegion: company.region, postalCode: company.postcode, addressCountry: "IN" } },
          { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: BRAND, publisher: { "@id": `${SITE_URL}/#organisation` }, inLanguage: "en-IN" },
        ],
      }} />
    </ConsultProvider>
  );
}
