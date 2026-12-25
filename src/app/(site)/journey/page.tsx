import { JourneyTimeline } from "@/components/site/journey";
import { CallToAction } from "@/components/site/parts";
import { JsonLd, PageHero } from "@/components/ui/bits";
import { totalSteps } from "@/content/journey";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/journey", "Our process: the study abroad journey in 20 steps", "See every step from first consultation to arrival on campus, and exactly who does what: our counsellors, you, or an outside provider.");
const crumbs = [{ name: "Our process", href: "/journey" }];

export default function Journey() {
  return (
    <>
      <PageHero title="From first question to first week" crumbs={crumbs} lead={`${totalSteps} steps in five phases. Each one says who does the work, so you always know what to expect from us and what we need from you.`} />
      <div className="wrap max-w-6xl py-14 lg:py-20"><JourneyTimeline /></div>
      <CallToAction title="Start with step one" />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
