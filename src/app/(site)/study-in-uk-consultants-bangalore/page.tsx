import { BengaluruCountry } from "@/components/site/bengaluru-country";
import { bengaluruPage } from "@/content/bengaluru-pages";
import { pageMeta } from "@/lib/seo";

const page = bengaluruPage("united-kingdom")!;
export const metadata = pageMeta(page.path, page.title, page.description, { image: page.photo });
export default function Page() { return <BengaluruCountry page={page} />; }
