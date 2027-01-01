import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleItem } from "@/components/site/cards";
import { ShareLinks } from "@/components/site/client-extras";
import { ConsultButton } from "@/components/site/consult";
import { CallToAction, Sources } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/markdown";
import { helpPage } from "@/content/country-help";
import { getArticle, listArticles, listCountries, readingMinutes } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { BRAND, SITE_URL, formatDate, guideCountry, readNext, shortName } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const a = await getArticle((await params).slug);
  return a ? pageMeta(`/blog/${a.slug}`, a.title, a.excerpt, { image: a.imageUrl, type: "article" }) : {};
}

export default async function Article({ params }: Props) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const [articles, countries] = await Promise.all([listArticles(), listCountries()]);
  const related = readNext(a, articles, countries);
  const country = guideCountry(a.title, countries);
  const help = country && helpPage(country.slug);
  const subject = `Article: ${a.title}`;
  const crumbs = [{ name: "Guides", href: "/blog" }, { name: a.title, href: `/blog/${a.slug}` }];
  const url = `${SITE_URL}/blog/${a.slug}`;
  const updated = formatDate(a.updatedAt) !== formatDate(a.publishedAt);
  return (
    <>
      <PageHero title={a.title} crumbs={crumbs} lead={a.excerpt}>
        <p className="text-slate">By {a.author}. Published <time dateTime={new Date(a.publishedAt!).toISOString()}>{formatDate(a.publishedAt)}</time>{updated && <>, updated <time dateTime={new Date(a.updatedAt).toISOString()}>{formatDate(a.updatedAt)}</time></>}. {readingMinutes(a.body.split(/\s+/).length)} min read.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><ConsultButton destination={country?.name} subject={subject} />{country && <Link href={help?.path ?? `/destinations/${country.slug}`} className="link font-semibold text-blue">{help ? `How we help with ${shortName(country)}` : `Study in ${shortName(country)}`}</Link>}</div>
      </PageHero>
      <article className="wrap max-w-5xl py-14 lg:py-20">
        {a.imageUrl && <figure className="mb-12"><div className="relative aspect-[16/9] overflow-hidden rounded-lg"><Image src={a.imageUrl} alt="" fill priority sizes="(min-width: 1024px) 60rem, 92vw" className="object-cover" /></div>{a.imageCredit && <figcaption className="mt-2 text-sm text-slate">{a.imageCredit}</figcaption>}</figure>}
        <Markdown>{a.body}</Markdown>
        <div className="mt-12 max-w-[68ch] space-y-8 border-t pt-8"><ShareLinks url={url} title={a.title} /><Sources items={a.sources} /></div>
      </article>
      {related.length > 0 && <section className="wrap pb-20"><h2 className="h-section mb-10">Read next</h2><div className="grid gap-10 md:grid-cols-3">{related.map((r) => <ArticleItem key={r.slug} a={r} />)}</div></section>}
      <CallToAction title="Have a question this did not answer?" destination={country?.name} subject={subject} />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: a.title, description: a.excerpt, datePublished: new Date(a.publishedAt!).toISOString(), dateModified: new Date(a.updatedAt).toISOString(), mainEntityOfPage: url, image: `${SITE_URL}${a.imageUrl ?? "/brand/share.png"}`, author: { "@type": a.author === BRAND ? "Organization" : "Person", name: a.author }, publisher: { "@id": `${SITE_URL}/#organisation` } }} />
    </>
  );
}
