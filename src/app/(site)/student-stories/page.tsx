import { Story } from "@/components/site/cards";
import { CallToAction } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { listTestimonials } from "@/lib/queries";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

const crumbs = [{ name: "Student stories", href: "/student-stories" }];
export async function generateMetadata() {
  const stories = await listTestimonials();
  return pageMeta("/student-stories", "Student stories", "Students guided by Sampurna Pathshala describe their applications, their universities and their first weeks abroad.", { noindex: stories.every((s) => s.isDemo) });
}

export default async function Stories() {
  const stories = await listTestimonials();
  return (
    <>
      <PageHero title="Student stories" crumbs={crumbs} lead={stories.some((s) => s.isDemo) ? "We publish a student's words only with written permission. The entries below are samples that show the format, and they will be replaced." : "In their own words, published with their permission."} />
      <ul className="wrap grid gap-x-12 gap-y-16 py-16 md:grid-cols-2 lg:grid-cols-3 lg:py-24">{stories.map((s) => <li key={s.id} className="border-t-2 border-navy pt-6"><Story s={s} /></li>)}</ul>
      <CallToAction title="Your story could start this week" />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
