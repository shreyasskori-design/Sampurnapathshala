import { TokenPage } from "@/components/site/newsletter-token";
import { confirmSubscription } from "../actions";

export const metadata = { title: "Confirm your subscription", robots: { index: false }, referrer: "no-referrer" as const };
export default async function Confirm({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <TokenPage token={(await searchParams).token} action={confirmSubscription} title="Confirm your subscription" text="Press the button to start receiving study abroad updates by email." button="Confirm subscription" done="You are subscribed" doneText="Thank you. Every email we send has an unsubscribe link." />;
}
