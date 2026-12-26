"use client";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { campaign } from "@/components/forms/use-submit";
import { waHref } from "@/lib/site";
import { contactChannel } from "@/lib/visit-source";

/** Lenis, on devices with a mouse and only when motion is welcome. Phones keep their native scrolling. */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let stop = () => {};
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: true, anchors: { offset: -104 }, lerp: 0.12, prevent: (node) => !!node.closest("dialog") });
      stop = () => lenis.destroy();
    });
    return () => { cancelled = true; stop(); };
  }, []);
  return null;
}

export function PageCounter() {
  const pathname = usePathname();
  useEffect(() => { void fetch("/api/views", { method: "POST", body: pathname, keepalive: true }).catch(() => {}); }, [pathname]);
  useEffect(() => {
    campaign();
    const onClick = (e: MouseEvent) => {
      const channel = contactChannel((e.target as Element | null)?.closest?.("a")?.href ?? "");
      if (channel) void fetch("/api/views", { method: "POST", body: `/click/${channel}`, keepalive: true }).catch(() => {});
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

const KEY = "sp_cookie_choice";
const CHANGE = "sp-cookie-change";
const subscribe = (cb: () => void) => { addEventListener(CHANGE, cb); return () => removeEventListener(CHANGE, cb); };
const read = () => { try { return localStorage.getItem(KEY) ?? "unset"; } catch { return "declined"; } };
function choose(value: "accepted" | "declined") {
  try { localStorage.setItem(KEY, value); } catch { /* Nothing optional loads without a stored choice. */ }
  if (value === "declined") for (const c of document.cookie.split(";")) if (/^\s*_ga/.test(c)) document.cookie = `${c.split("=")[0].trim()}=; max-age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
  dispatchEvent(new Event(CHANGE));
}

/** Google Analytics loads only after the visitor agrees. With no measurement ID there is nothing to ask. */
export function Analytics({ id, nonce }: { id?: string; nonce?: string }) {
  const choice = useSyncExternalStore(subscribe, read, () => "server");
  if (!id) return null;
  return (
    <>
      {choice === "accepted" && <>
        <Script nonce={nonce} src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
        <Script nonce={nonce} id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}</Script>
      </>}
      {choice === "unset" && (
        <section aria-label="Cookies" className="fixed inset-x-3 bottom-[5.25rem] z-50 max-w-md rounded-lg bg-white p-5 shadow-[0_20px_60px_-15px_rgb(10_37_64/.45)] ring-1 ring-line lg:bottom-5 lg:left-5">
          <p className="text-[.97rem]">May we use Google Analytics cookies to see which pages help students? The site works the same either way. <Link href="/legal/cookie-policy" className="font-semibold text-blue underline">Cookie Policy</Link></p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-line btn-sm" onClick={() => choose("declined")}>No, thanks</button>
            <button type="button" className="btn btn-line btn-sm" onClick={() => choose("accepted")}>Allow analytics</button>
          </div>
        </section>
      )}
    </>
  );
}
export function CookieSettings({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;
  return <button type="button" className="hover:underline" onClick={() => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } dispatchEvent(new Event(CHANGE)); }}>Cookie settings</button>;
}

/** Opens a WhatsApp chat with a first message that names the page the visitor is reading. */
export function WhatsAppLink({ number, children, className, label }: { number: string; children: ReactNode; className?: string; label?: string }) {
  const hello = "Hello Sampurna Pathshala, I would like to ask about studying abroad.";
  return (
    <a href={waHref(number, hello)} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}
      onClick={(e) => { e.currentTarget.href = waHref(number, location.pathname === "/" ? hello : `${hello}\nI am reading: ${document.title.split(" | ")[0]}`); }}>{children}</a>
  );
}

export function WhatsAppIcon({ className = "size-6" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path d="M12 2a9.9 9.9 0 0 0-8.500 15L2 22l5.150-1.450A9.950 9.950 0 1 0 12 2Zm0 18.100a8.100 8.100 0 0 1-4.150-1.140l-.3-.18-3.050.86.830-2.970-.2-.310A8.100 8.100 0 1 1 12 20.100Zm4.450-6.060c-.240-.120-1.440-.710-1.670-.790-.220-.080-.390-.120-.550.120-.160.250-.630.790-.770.960-.140.160-.280.180-.530.060a6.650 6.650 0 0 1-3.330-2.910c-.250-.430.250-.400.720-1.330.080-.170.040-.310-.020-.430-.060-.120-.550-1.330-.760-1.820-.200-.480-.400-.410-.550-.420h-.470a.9.900 0 0 0-.650.300c-.220.250-.850.840-.850 2.040s.870 2.370.990 2.530c.120.160 1.720 2.620 4.160 3.670 1.550.670 2.150.720 2.920.610.470-.070 1.440-.590 1.650-1.160.200-.570.200-1.060.140-1.160-.060-.100-.220-.160-.470-.280Z" /></svg>;
}

/** Google Maps loads on request, so opening the page shares nothing with Google. */
export function MapEmbed({ query, address }: { query: string; address: string }) {
  const [show, setShow] = useState(false);
  const q = encodeURIComponent(query);
  return (
    <div className="relative grid min-h-80 place-items-center overflow-hidden rounded-lg bg-sky">
      {show ? <iframe title={`Map: ${address}`} src={`https://www.google.com/maps?q=${q}&output=embed`} className="absolute inset-0 size-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : (
        <div className="p-8 text-center">
          <p className="mx-auto max-w-sm text-slate">The map comes from Google, which may set its own cookies.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn btn-primary" onClick={() => setShow(true)}>Show the map</button>
            <a className="btn btn-line" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
          </div>
        </div>
      )}
    </div>
  );
}

export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url), text = encodeURIComponent(title);
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[.97rem] font-semibold text-blue">
      <a className="link" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${text}%20${u}`}>WhatsApp</a>
      <a className="link" target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}>LinkedIn</a>
      <a className="link" target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}>Facebook</a>
      <button type="button" className="link" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => setCopied(false))}>{copied ? "Link copied" : "Copy link"}</button>
    </div>
  );
}
