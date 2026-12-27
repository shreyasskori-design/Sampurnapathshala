import type { startAdvice } from "@/lib/pipeline";

/** What the start month means for the next call. */
export function StartTag({ advice }: { advice: ReturnType<typeof startAdvice> }) {
  if (!advice) return null;
  return <span className={`tag mt-1 block w-fit ${advice === "call_today" ? "bg-[#fbeceb] text-danger" : "bg-gold/25"}`}>{advice === "call_today" ? "Call today" : "Offer September"}</span>;
}
