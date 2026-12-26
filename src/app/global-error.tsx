"use client";
import { PageError } from "@/components/ui/page-error";
import "./globals.css";

/** Last resort, when even the page frame fails. */
export default function GlobalError(props: { error: Error; reset: () => void }) {
  return <html lang="en-IN"><body><title>Sampurna Pathshala</title><PageError {...props} /></body></html>;
}
