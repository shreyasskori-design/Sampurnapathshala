"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiResult } from "@/lib/public-api";

/** Collects campaign tags kept for this visit only. */
export function campaign(): Record<string, string> {
  try {
    const params = new URLSearchParams(location.search);
    const found = Object.fromEntries([...params].filter(([k]) => k.startsWith("utm_")).slice(0, 6).map(([k, v]) => [k, v.slice(0, 200)]));
    if (Object.keys(found).length) sessionStorage.setItem("utm", JSON.stringify(found));
    return JSON.parse(sessionStorage.getItem("utm") ?? "{}");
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
