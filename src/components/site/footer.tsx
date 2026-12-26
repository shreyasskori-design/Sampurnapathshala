import Image from "next/image";
import Link from "next/link";
import { bengaluruPages } from "@/content/bengaluru-pages";
import { COMPANY_NAME, MAIN_DESTINATIONS, fullAddress, telHref, type Settings } from "@/lib/site";
import { CookieSettings, WhatsAppLink } from "./client-extras";
import { ConsultButton } from "./consult";

type LinkItem = { slug: string; name: string };
export function Footer({ countries, lists, company, services, legal, stories }: { countries: LinkItem[]; lists: LinkItem[]; company: Settings["company"]; services: LinkItem[]; legal: { slug: string; title: string }[]; stories: boolean }) {
  const groups: [string, [string, string][]][] = [
    ["Study in", [...countries.slice(0, MAIN_DESTINATIONS).map((c) => [c.name, `/destinations/${c.slug}`] as [string, string]), ["All destinations", "/destinations"]]],
    ["Explore", [["Universities", "/universities"], ["Courses", "/courses"], ["Scholarships", "/scholarships"], ["Guides", "/blog"], ["Events", "/events"]]],
    ["University lists", lists.map((c) => [`Universities in ${c.name}`, `/destinations/${c.slug}/universities`])],
    ["Services", services.map((s) => [s.name, `/services#${s.slug}`])],
    ["Company", [["About us", "/about"], ["All services", "/services"], ...(stories ? [["Student stories", "/student-stories"] as [string, string]] : []), ["Our process", "/journey"], ["Study abroad consultants in Bangalore", "/study-abroad-consultants-bangalore"], ...bengaluruPages.map((p) => [p.title, p.path] as [string, string]), ["Contact", "/contact"]]],
  ];
  const social = (["instagram", "facebook", "linkedin", "youtube"] as const).filter((k) => company[k]);
  return (
    <footer className="on-navy pb-24 pt-16 lg:pb-10 lg:pt-24">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Image src="/brand/logo-full-on-dark.svg" alt="Sampurna Pathshala" width={234} height={140} unoptimized />
            <address className="mt-7 max-w-xs not-italic leading-relaxed text-[#c4d3e2]">
              {fullAddress(company)}
            </address>
            <p className="mt-5 space-y-1.5 text-lg">
              <a href={telHref(company.phone)} className="block w-fit hover:text-leaf">{company.phone}</a>
              {company.secondPhone && <a href={telHref(company.secondPhone)} className="block w-fit hover:text-leaf">{company.secondPhone}</a>}
              {company.whatsapp && <WhatsAppLink number={company.whatsapp} className="block w-fit hover:text-leaf">WhatsApp {company.whatsapp}</WhatsAppLink>}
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
            {legal.map((p) => <li key={p.slug}><Link href={`/legal/${p.slug}`} className="hover:underline">{p.title}</Link></li>)}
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
