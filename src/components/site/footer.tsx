import Image from "next/image";
import Link from "next/link";
import { COMPANY_NAME, telHref, waHref, type Settings } from "@/lib/site";
import { legalPages } from "@/content/legal";
import { CookieSettings } from "./client-extras";
import { ConsultButton } from "./consult";

export function Footer({ countries, company }: { countries: { slug: string; name: string }[]; company: Settings["company"] }) {
  const groups: [string, [string, string][]][] = [
    ["Study in", countries.map((c) => [c.name, `/destinations/${c.slug}`])],
    ["Explore", [["Universities", "/universities"], ["Courses", "/courses"], ["Scholarships", "/scholarships"], ["Guides", "/blog"], ["Events", "/events"], ["Student stories", "/student-stories"]]],
    ["Company", [["About us", "/about"], ["Our process", "/journey"], ["Study abroad consultants in Bangalore", "/study-abroad-consultants-bangalore"], ["Contact", "/contact"]]],
  ];
  const social = (["instagram", "facebook", "linkedin", "youtube"] as const).filter((k) => company[k]);
  return (
    <footer className="on-navy pb-24 pt-16 lg:pb-10 lg:pt-24">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Image src="/brand/logo-full-on-dark.svg" alt="Sampurna Pathshala" width={234} height={140} unoptimized />
            <address className="mt-7 max-w-xs not-italic leading-relaxed text-[#c4d3e2]">
              {company.addressLine}, {company.city} {company.postcode}, {company.region}, India
            </address>
            <p className="mt-5 space-y-1.5 text-lg">
              <a href={telHref(company.phone)} className="block w-fit hover:text-leaf">{company.phone}</a>
              {company.secondPhoneConfirmed && <a href={telHref(company.secondPhone)} className="block w-fit hover:text-leaf">{company.secondPhone}</a>}
              {company.whatsappConfirmed && <a href={waHref(company.whatsapp, "Hello, I would like to ask about studying abroad.")} className="block w-fit hover:text-leaf">WhatsApp {company.whatsapp}</a>}
              <a href={`mailto:${company.email}`} className="block w-fit break-all hover:text-leaf">{company.email}</a>
            </p>
            <ConsultButton className="btn btn-leaf mt-7" />
          </div>
          <div className="grid gap-10 xs:grid-cols-2 md:grid-cols-3">
            {groups.map(([title, items]) => (
              <nav key={title} aria-label={title}>
                <h2 className="text-xl">{title}</h2>
                <ul className="mt-4 space-y-2.5 text-[#c4d3e2]">{items.map(([n, h]) => <li key={h}><Link href={h} className="hover:text-white hover:underline">{n}</Link></li>)}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-16 border-t border-[#2a4664] pt-7 text-[.95rem] text-[#c4d3e2]">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalPages.map((p) => <li key={p.slug}><Link href={`/legal/${p.slug}`} className="hover:underline">{p.title}</Link></li>)}
            <li><Link href="/photo-credits" className="hover:underline">Photo credits</Link></li>
            <li><CookieSettings enabled={!!process.env.NEXT_PUBLIC_GA_ID} /></li>
            {social.map((k) => <li key={k}><a href={company[k]} target="_blank" rel="noopener noreferrer" className="capitalize hover:underline">{k}</a></li>)}
          </ul>
          <p className="mt-6 max-w-4xl">Admission decisions are made by universities and visa decisions by governments. We guide and prepare students. We cannot promise either outcome.</p>
          <p className="mt-4">© {new Date().getFullYear()} {COMPANY_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
