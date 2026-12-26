import { Phone, CalendarCheck } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { Analytics, PageCounter, SmoothScroll, WhatsAppIcon, WhatsAppLink } from "@/components/site/client-extras";
import { ConsultButton, ConsultProvider } from "@/components/site/consult";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/ui/bits";
import { listBanners, listCountries, listLegalPages, listServices, listTestimonials } from "@/lib/queries";
import { openingHoursLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { BRAND, COMPANY_NAME, COUNTRY_LIST_MIN, SITE_URL, isLive, shortName, telHref } from "@/lib/site";

// Pages are rendered per request because the security policy uses a fresh nonce. Data comes from the cache.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [countries, settings, head, services, legal, stories, banners] = await Promise.all([listCountries(), getSettings(), headers(), listServices(), listLegalPages(), listTestimonials(), listBanners()]);
  const { company, popup } = settings;
  const notice = banners.find((b) => b.placement === "notice" && isLive(b));
  const nav = countries.map(({ slug, name, capital }) => ({ slug, name, capital }));
  const social = [company.instagram, company.facebook, company.linkedin, company.youtube].filter(Boolean);
  return (
    <ConsultProvider destinations={countries.map((c) => c.name)} popup={popup} whatsapp={company.whatsapp}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-navy focus:px-4 focus:py-3 focus:text-white">Skip to content</a>
      {notice && <div className="bg-navy px-5 py-2.5 text-center text-[.97rem] text-white">{notice.title}{notice.linkUrl && <Link href={notice.linkUrl} className="ml-2.5 font-semibold text-leaf underline underline-offset-4">{notice.linkLabel || "Read more"}</Link>}</div>}
      <Header countries={nav} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer countries={nav} lists={countries.filter((c) => c.universities >= COUNTRY_LIST_MIN).slice(0, 7).map((c) => ({ slug: c.slug, name: shortName(c) }))} company={company} services={services} legal={legal} stories={stories.length > 0} />
      <div className={`fixed inset-x-0 bottom-0 z-30 grid border-t bg-white pb-[env(safe-area-inset-bottom)] text-sm font-semibold lg:hidden ${company.whatsapp ? "grid-cols-3" : "grid-cols-2"}`}>
        <a href={telHref(company.phone)} className="flex min-h-14 items-center justify-center gap-2"><Phone size={19} aria-hidden="true" />Call</a>
        {company.whatsapp && <WhatsAppLink number={company.whatsapp} className="flex min-h-14 items-center justify-center gap-2 border-l"><WhatsAppIcon className="size-5" />WhatsApp</WhatsAppLink>}
        <ConsultButton className="flex min-h-14 items-center justify-center gap-2 bg-blue text-white"><CalendarCheck size={19} aria-hidden="true" />Book free</ConsultButton>
      </div>
      {company.whatsapp && <WhatsAppLink number={company.whatsapp} label={`Chat on WhatsApp, ${company.whatsapp}`} className="group fixed bottom-6 right-6 z-30 hidden h-14 items-center rounded-full bg-[#0b6e4f] px-4 text-white shadow-[0_14px_34px_-12px_rgb(10_37_64/.6)] transition-colors hover:bg-navy lg:flex">
        <WhatsAppIcon /><span className="max-w-0 overflow-hidden whitespace-nowrap font-semibold transition-[max-width,padding] duration-300 group-hover:max-w-48 group-hover:pl-2.5 group-focus-visible:max-w-48 group-focus-visible:pl-2.5">Chat on WhatsApp</span>
      </WhatsAppLink>}
      <SmoothScroll />
      <PageCounter />
      <Analytics id={process.env.NEXT_PUBLIC_GA_ID} nonce={head.get("x-nonce") ?? undefined} />
      <JsonLd data={{
        "@context": "https://schema.org", "@graph": [
          { "@type": ["EducationalOrganization", "LocalBusiness"], "@id": `${SITE_URL}/#organisation`, name: BRAND, legalName: COMPANY_NAME, url: SITE_URL, logo: `${SITE_URL}/brand/icon-512.png`, image: `${SITE_URL}/brand/share.png`,
            telephone: company.phone, ...(company.secondPhone ? { contactPoint: [company.phone, company.secondPhone].map((telephone) => ({ "@type": "ContactPoint", telephone, contactType: "customer service", areaServed: "IN" })) } : {}), email: company.email, areaServed: "IN", ...openingHoursLd(company.hours), ...(social.length ? { sameAs: social } : {}), hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.mapQuery)}`,
            address: { "@type": "PostalAddress", streetAddress: company.addressLine, addressLocality: company.city, addressRegion: company.region, postalCode: company.postcode, addressCountry: "IN" } },
          { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: BRAND, publisher: { "@id": `${SITE_URL}/#organisation` }, inLanguage: "en-IN" },
        ],
      }} />
    </ConsultProvider>
  );
}
