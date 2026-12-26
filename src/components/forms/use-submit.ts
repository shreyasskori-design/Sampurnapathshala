"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiResult } from "@/lib/public-api";
import { visitSource } from "@/lib/visit-source";

/**
 * Where this visit came from: campaign tags, the referring site and the first page. Kept for this browser tab only.
 * Runs on the first page of a visit, because the tags are gone from the address once the visitor opens another page.
 */
export function campaign(): Record<string, string> {
  try {
    const found = visitSource(location.href, document.referrer);
    const kept = JSON.parse(sessionStorage.getItem("utm") ?? "null") as Record<string, string> | null;
    if (kept && !Object.keys(found).some((k) => k.startsWith("utm_"))) return kept;
    sessionStorage.setItem("utm", JSON.stringify(found));
    return found;
  } catch { return {}; }
}

export function useSubmit(url: string) {
  const startedAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  const send = useCallback(async (data: object): Promise<ApiResult> => {
    setBusy(true);
    setResult(null);
    let answer: ApiResult;
    try {
      const turnstile = holder.current?.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]')?.value ?? "";
      const response = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, website: trap.current?.value ?? "", startedAt: startedAt.current, turnstile }),
        signal: AbortSignal.timeout(20_000),
      });
      answer = (await response.json()) as ApiResult;
    } catch {
      answer = { ok: false, message: "We could not reach our server. Check your connection and press send again. Nothing you typed is lost." };
    }
    setResult(answer);
    setBusy(false);
    return answer;
  }, [url]);

  return { send, busy, result, trap, holder };
}
