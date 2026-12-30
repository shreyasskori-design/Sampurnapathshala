import { EnquiryForm } from "@/components/forms/enquiry-form";
import { MapEmbed, WhatsAppLink } from "@/components/site/client-extras";
import { ConsultButton } from "@/components/site/consult";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { COMPANY_NAME, fullAddress, telHref } from "@/lib/site";

export const metadata = pageMeta("/contact", "Contact us", "Students anywhere in India can call, write or meet us online. Our office is in Canara Bank Layout, Vidyaranyapura Post, Bengaluru 560097.");
const crumbs = [{ name: "Contact", href: "/contact" }];

export default async function Contact() {
  const { company: c } = await getSettings();
  const address = fullAddress(c);
  return (
    <>
      <PageHero title="Come and talk to us" crumbs={crumbs} lead="Call, write or meet us online from anywhere in India, or visit our office in Bengaluru. Parents are always welcome."><div className="flex flex-wrap gap-3"><ConsultButton /><a href={telHref(c.phone)} className="btn btn-line bg-white">Call {c.phone}</a>{c.whatsapp && <WhatsAppLink number={c.whatsapp} className="btn btn-line bg-white">Chat on WhatsApp</WhatsAppLink>}</div></PageHero>
      <div className="wrap grid gap-14 py-16 lg:grid-cols-[1fr_1.35fr] lg:gap-24 lg:py-24">
        <div>
          <h2 className="h-section">Our office</h2>
          <address className="mt-5 not-italic"><strong className="block font-semibold">{COMPANY_NAME}</strong><span className="mt-1 block max-w-sm text-slate">{address}</span></address>
          <dl className="mt-8 border-t">
            <div className="border-b py-4"><dt className="text-slate">Phone</dt><dd className="mt-1 text-xl font-semibold"><a className="hover:text-blue" href={telHref(c.phone)}>{c.phone}</a>{c.secondPhone && <a className="block hover:text-blue" href={telHref(c.secondPhone)}>{c.secondPhone}</a>}</dd></div>
            {c.whatsapp && <div className="border-b py-4"><dt className="text-slate">WhatsApp</dt><dd className="mt-1 text-xl font-semibold"><WhatsAppLink number={c.whatsapp} className="hover:text-blue">{c.whatsapp}</WhatsAppLink></dd></div>}
            <div className="border-b py-4"><dt className="text-slate">Email</dt><dd className="mt-1 break-all text-xl font-semibold"><a className="hover:text-blue" href={`mailto:${c.email}`}>{c.email}</a></dd></div>
            <div className="border-b py-4"><dt className="text-slate">Opening hours</dt><dd className="mt-1 whitespace-pre-line font-semibold">{c.hours || "Please call before you visit."}</dd></div>
          </dl>
        </div>
        <section aria-labelledby="write"><h2 id="write" className="h-section mb-7">Send us a question</h2><EnquiryForm kind="general" subject="Contact page" /></section>
      </div>
      <section className="wrap pb-16" aria-label="Map"><MapEmbed query={c.mapQuery} address={address} /></section>
      <section className="bg-sky py-16 lg:py-24" aria-labelledby="callback"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-24"><div><h2 id="callback" className="h-section">Prefer a call?</h2><p className="lead mt-4">Leave your number and the best time to reach you.</p></div><EnquiryForm kind="callback" subject="Callback request" /></div></section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
