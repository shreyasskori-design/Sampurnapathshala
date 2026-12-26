"use client";
import { unstable_isUnrecognizedActionError as isOldAction } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "sp_reloaded_at";
/** A page opened before an update can ask for a form handler or a script that the new version no longer has. */
export const isStalePage = (error: unknown) => isOldAction(error) || (error instanceof Error && (error.name === "ChunkLoadError" || /Loading (CSS )?chunk .+ failed/.test(error.message)));

/** Loads the new version by itself after an update, at most once a minute, so that a real fault cannot cause a loop. */
export function PageError({ error, reset }: { error: unknown; reset: () => void }) {
  const [stale] = useState(() => isStalePage(error));
  useEffect(() => {
    if (!stale) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < 60_000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch { return; }
    const timer = setTimeout(() => location.reload(), 2500);
    return () => clearTimeout(timer);
  }, [stale]);
  return (
    <div className="wrap grid min-h-[60vh] content-center py-20" role="alert">
      <h1 className="h-page">{stale ? "The website was just updated" : "This page did not load"}</h1>
      <p className="lead mt-5 max-w-xl">{stale ? "The new version is loading. If you were filling in a form, please enter it again." : <>The fault is on our side. Please try again. If it keeps happening, call us on <a href="tel:+918618334698" className="font-semibold text-blue">+91 86183 34698</a>.</>}</p>
      <button type="button" onClick={stale ? () => location.reload() : reset} className="btn btn-primary mt-8 w-fit">{stale ? "Load it now" : "Try again"}</button>
    </div>
  );
}
