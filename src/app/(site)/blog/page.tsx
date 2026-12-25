import Link from "next/link";
import { ArticleItem } from "@/components/site/cards";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listArticles } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { articleCategories } from "@/lib/site";

export const metadata = pageMeta("/blog", "Study abroad guides", "Plain guides to choosing a country, applications, English tests, statements of purpose, budgets and visas for Indian students.");
const crumbs = [{ name: "Guides", href: "/blog" }];

export default async function Blog({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, all] = await Promise.all([searchParams, listArticles()]);
  const used = articleCategories.filter((c) => all.some((a) => a.category === c));
  const chosen = used.find((c) => c === category);
  const list = chosen ? all.filter((a) => a.category === chosen) : all;
  return (
    <>
      <PageHero title="Guides for students and parents" crumbs={crumbs} lead="Short, practical reading for each stage of the decision." />
      <div className="wrap py-14 lg:py-20">
        <nav aria-label="Category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2">{["", ...used].map((c) => <Link key={c} scroll={false} href={c ? `/blog?category=${encodeURIComponent(c)}` : "/blog"} aria-current={(chosen ?? "") === c ? "true" : undefined} className="btn btn-sm shrink-0 border-[1.5px] border-line aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white">{c || "All guides"}</Link>)}</nav>
        {list.length ? <>
          <h2 className="sr-only">Latest guides</h2>
          <div className="mt-12 max-w-4xl"><ArticleItem a={list[0]} large /></div>
          <div className="mt-14 grid gap-x-16 gap-y-12 border-t pt-12 md:grid-cols-2">{list.slice(1).map((a) => <ArticleItem key={a.slug} a={a} />)}</div>
        </> : <p className="mt-10 text-lg">The first guides are being written. Please check back soon.</p>}
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
