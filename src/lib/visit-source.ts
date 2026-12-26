/** Reads campaign tags, the referring site's name and the landing page. No visitor or click identifier is kept. */
export function visitSource(href: string, referrer: string): Record<string, string> {
  const url = new URL(href);
  const found: Record<string, string> = Object.fromEntries([...url.searchParams].filter(([k]) => /^utm_[a-z_]{1,30}$/.test(k)).slice(0, 6).map(([k, v]) => [k, v.slice(0, 200)]));
  // Google adds these to paid clicks. Meta adds its own to every link opened from its apps, paid or not. Only the fact is kept, not the identifier.
  if (["gclid", "gbraid", "wbraid"].some((k) => url.searchParams.has(k))) found.ad = "google";
  else if (url.searchParams.has("fbclid")) found.source_app = "facebook or instagram";
  try {
    const from = new URL(referrer).hostname.replace(/^www\./, "");
    if (from && from !== url.hostname.replace(/^www\./, "")) found.source_site = from.slice(0, 200);
  } catch { /* Opened directly, or the other site hides its address. */ }
  found.landing_page = url.pathname.slice(0, 200);
  return found;
}

/** The way a visitor chose to contact us, read from the link they pressed. Share links do not count. */
export function contactChannel(href: string): "call" | "whatsapp" | "email" | null {
  if (href.startsWith("tel:")) return "call";
  if (href.startsWith("mailto:")) return "email";
  return /^https:\/\/wa\.me\/\d/.test(href) ? "whatsapp" : null;
}
