import { TokenPage } from "@/components/site/newsletter-token";
import { unsubscribe } from "../actions";

export const metadata = { title: "Unsubscribe", robots: { index: false }, referrer: "no-referrer" as const };
export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <TokenPage token={(await searchParams).token} action={unsubscribe} title="Unsubscribe" text="Press the button and we will stop sending you newsletters." button="Unsubscribe me" done="You are unsubscribed" doneText="We will not send you any more newsletters. You can subscribe again at any time." />;
}
