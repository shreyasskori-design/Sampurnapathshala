import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/markdown";
import { getLegalPage, listLegalPages } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const p = await getLegalPage((await params).slug);
  return p ? pageMeta(`/legal/${p.slug}`, p.title, p.intro, { noindex: !p.reviewed }) : {};
}

export default async function Legal({ params }: Props) {
  const { slug } = await params;
  const [{ legal }, page, pages] = await Promise.all([getSettings(), getLegalPage(slug), listLegalPages()]);
  if (!page) notFound();
  const crumbs = [{ name: page.title, href: `/legal/${page.slug}` }];
  const body = legal.grievanceContact ? page.body.replace(/\[name[^\]]*to be supplied\]/g, () => legal.grievanceContact) : page.body;
  return (
    <>
      <PageHero title={page.title} crumbs={crumbs} lead={page.intro}>{page.reviewed && legal.effectiveDate && <p className="text-slate">In effect from {formatDate(legal.effectiveDate)}</p>}</PageHero>
      <div className="wrap grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-20 lg:py-20">
        <div>
          {!page.reviewed && <p role="note" className="mb-10 max-w-[68ch] rounded-lg border-2 border-gold bg-[#fbf6ea] p-5"><strong className="font-semibold">Draft for legal review.</strong> A qualified Indian lawyer has not yet approved this document. Points in square brackets are still open.</p>}
          <Markdown>{body}</Markdown>
        </div>
        <nav aria-label="Legal documents"><ul className="space-y-1 border-l lg:sticky lg:top-32">{pages.map((p) => <li key={p.slug}><Link href={`/legal/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined} className="-ml-px block border-l-2 border-transparent py-1.5 pl-5 text-slate hover:text-navy aria-[current=page]:border-leafink aria-[current=page]:font-semibold aria-[current=page]:text-navy">{p.title}</Link></li>)}</ul></nav>
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
