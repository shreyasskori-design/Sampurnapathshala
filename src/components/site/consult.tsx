"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const ConsultationForm = dynamic(() => import("../forms/consultation-form").then((m) => m.ConsultationForm), { loading: () => <p className="py-16 text-center text-slate">Opening the form...</p> });

type Prefill = { destination?: string; course?: string; subject?: string };
const Context = createContext<(prefill?: Prefill) => void>(() => {});
const WhatsApp = createContext("");
/** The company's WhatsApp number, or an empty string when chat is switched off. */
export const useWhatsApp = () => useContext(WhatsApp);
const SEEN = "sp_invited";

/** Holds the one consultation dialog for the whole site and decides when it may open by itself. */
export function ConsultProvider({ children, destinations, popup, whatsapp }: { children: ReactNode; whatsapp: string; destinations: string[]; popup: { delayed: boolean; delaySeconds: number; exitIntent: boolean } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const [round, setRound] = useState(0);

  const remember = () => { try { localStorage.setItem(SEEN, String(Date.now())); } catch { /* Private mode: the visit still works. */ } };
  const open = useCallback((next: Prefill = {}) => {
    remember();
    setPrefill((current) => (current && JSON.stringify(current) === JSON.stringify(next) ? current : next));
    dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();

  useEffect(() => { dialog.current?.close(); }, [pathname]);

  // An invitation appears at most once in 30 days, never on a page that already has a form, and never while someone types.
  useEffect(() => {
    if (/^\/(consultation|contact|legal|newsletter|events\/)/.test(pathname)) return;
    let last = 0;
    try { last = Number(localStorage.getItem(SEEN)) || 0; } catch { return; }
    if (Date.now() - last < 30 * 86_400_000) return;
    const offer = () => {
      try { if (Number(localStorage.getItem(SEEN))) return; } catch { return; }
      const active = document.activeElement;
      if (document.querySelector("dialog[open]") || (active && /INPUT|TEXTAREA|SELECT/.test(active.tagName))) return;
      open();
    };
    const timer = popup.delayed ? setTimeout(offer, Math.max(30, popup.delaySeconds) * 1000) : undefined;
    const ready = Date.now() + 8000;
    const leave = (e: MouseEvent) => { if (e.clientY <= 0 && !e.relatedTarget && Date.now() > ready) offer(); };
    const desktop = popup.exitIntent && matchMedia("(hover: hover) and (min-width: 1024px)").matches;
    if (desktop) document.addEventListener("mouseout", leave);
    return () => { clearTimeout(timer); document.removeEventListener("mouseout", leave); };
  }, [pathname, popup.delayed, popup.delaySeconds, popup.exitIntent, open]);

  return (
    <Context.Provider value={open}>
      <WhatsApp.Provider value={whatsapp}>{children}
      <dialog ref={dialog} aria-labelledby="consult-title" data-lenis-prevent className="consult-dialog" onClick={(e) => { if (e.target === dialog.current) close(); }}>
        <div className="grid min-h-full md:grid-cols-[17rem_1fr]">
          <div className="on-navy relative hidden flex-col justify-between overflow-hidden p-8 md:flex">
            <Image src="/brand/logo-compact-on-dark.svg" alt="" width={150} height={88} unoptimized />
            <p className="font-display text-[1.7rem] leading-snug">Bring your marks, your doubts and your parents.</p>
            <svg viewBox="0 0 200 120" fill="none" aria-hidden="true"><path d="M0 116C60 112 140 80 198 6" stroke="var(--color-leaf)" strokeWidth="4" strokeLinecap="round" /></svg>
          </div>
          <div className="p-6 sm:p-9">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="consult-title" className="text-[1.9rem]">Book a free consultation</h2>
                <p className="mt-1.5 text-slate">Three short steps. Only your contact details are required.</p>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-full hover:bg-sky"><X aria-hidden="true" /></button>
            </div>
            {prefill && <ConsultationForm key={`${round}-${JSON.stringify(prefill)}`} destinations={destinations} {...prefill} onDone={() => { close(); setRound((r) => r + 1); }} />}
          </div>
        </div>
      </dialog></WhatsApp.Provider>
    </Context.Provider>
  );
}

/** Opens the dialog. Without JavaScript it is an ordinary link to the consultation page. */
export function ConsultButton({ children = "Book free consultation", className = "btn btn-primary", ...prefill }: Prefill & { children?: ReactNode; className?: string }) {
  const open = useContext(Context);
  return <Link href="/consultation" prefetch={false} className={className} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); open(prefill); }}>{children}</Link>;
}
