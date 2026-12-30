import { CountryHelp } from "@/components/site/country-help";
import { helpPage } from "@/content/country-help";
import { pageMeta } from "@/lib/seo";

const page = helpPage("united-kingdom")!;
export const metadata = pageMeta(page.path, page.title, page.description, { image: page.photo });
export default function Page() { return <CountryHelp page={page} />; }
