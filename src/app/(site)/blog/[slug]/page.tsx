import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleItem } from "@/components/site/cards";
import { ShareLinks } from "@/components/site/client-extras";
import { CallToAction, Sources } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/markdown";
import { getArticle, listArticles, readingMinutes } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { BRAND, SITE_URL, formatDate } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const a = await getArticle((await params).slug);
  return a ? pageMeta(`/blog/${a.slug}`, a.title, a.excerpt, { image: a.imageUrl, type: "article" }) : {};
}

export default async function Article({ params }: Props) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const others = (await listArticles()).filter((x) => x.slug !== a.slug);
  const related = [...others.filter((x) => x.category === a.category), ...others.filter((x) => x.category !== a.category)].slice(0, 3);
  const crumbs = [{ name: "Guides", href: "/blog" }, { name: a.title, href: `/blog/${a.slug}` }];
  const url = `${SITE_URL}/blog/${a.slug}`;
  const updated = formatDate(a.updatedAt) !== formatDate(a.publishedAt);
  return (
    <>
      <PageHero title={a.title} crumbs={crumbs} lead={a.excerpt}>
        <p className="text-slate">By {a.author}. Published <time dateTime={new Date(a.publishedAt!).toISOString()}>{formatDate(a.publishedAt)}</time>{updated && <>, updated <time dateTime={new Date(a.updatedAt).toISOString()}>{formatDate(a.updatedAt)}</time></>}. {readingMinutes(a.body.split(/\s+/).length)} min read.</p>
      </PageHero>
      <article className="wrap max-w-5xl py-14 lg:py-20">
        {a.imageUrl && <figure className="mb-12"><div className="relative aspect-[16/9] overflow-hidden rounded-lg"><Image src={a.imageUrl} alt="" fill priority sizes="(min-width: 1024px) 60rem, 92vw" className="object-cover" /></div>{a.imageCredit && <figcaption className="mt-2 text-sm text-slate">{a.imageCredit}</figcaption>}</figure>}
        <Markdown>{a.body}</Markdown>
        <div className="mt-12 max-w-[68ch] space-y-8 border-t pt-8"><ShareLinks url={url} title={a.title} /><Sources items={a.sources} /></div>
      </article>
      {related.length > 0 && <section className="wrap pb-20"><h2 className="h-section mb-10">Read next</h2><div className="grid gap-10 md:grid-cols-3">{related.map((r) => <ArticleItem key={r.slug} a={r} />)}</div></section>}
      <CallToAction title="Have a question this did not answer?" subject={`Article: ${a.title}`} />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: a.title, description: a.excerpt, datePublished: new Date(a.publishedAt!).toISOString(), dateModified: new Date(a.updatedAt).toISOString(), mainEntityOfPage: url, image: `${SITE_URL}${a.imageUrl ?? "/brand/share.png"}`, author: { "@type": a.author === BRAND ? "Organization" : "Person", name: a.author }, publisher: { "@id": `${SITE_URL}/#organisation` } }} />
    </>
  );
}
