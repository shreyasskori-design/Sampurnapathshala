import Link from "next/link";
import { Story } from "@/components/site/cards";
import { CallToAction } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listTestimonials } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

const crumbs = [{ name: "Student stories", href: "/student-stories" }];
export async function generateMetadata() {
  const stories = await listTestimonials();
  return pageMeta("/student-stories", "Student stories", "Students guided by Sampurna Pathshala describe their applications, their universities and their first weeks abroad.", { noindex: !stories.length });
}

export default async function Stories() {
  const stories = await listTestimonials();
  return (
    <>
      <PageHero title="Student stories" crumbs={crumbs} lead={"In their own words, published only with their written permission."} />
      {stories.length > 0 ? <ul className="wrap grid gap-x-12 gap-y-16 py-16 md:grid-cols-2 lg:grid-cols-3 lg:py-24">{stories.map((s) => <li key={s.id} className="border-t-2 border-navy pt-6"><Story s={s} /></li>)}</ul> : <div className="wrap max-w-5xl py-16 lg:py-24"><h2 className="h-section">Are you one of our students?</h2><p className="lead mt-5 max-w-2xl">We would like to hear how your applications, your visa and your first weeks went. Write to us, and we will ask for your written permission before anything appears here.</p><Link href="/contact" className="btn btn-primary mt-7">Share your story</Link></div>}
      <CallToAction title="Your story could start this week" />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
