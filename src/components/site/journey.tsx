"use client";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { deliveryLabels, phases, type Delivery } from "@/content/journey";

/** Home page version: five phases, each opening to its steps. */
export function JourneyPreview() {
  const [open, setPhase] = useState(0);
  const [moved, setMoved] = useState(false);
  const setOpen = (i: number) => { setPhase(i); setMoved(true); };
  const phase = phases[open];
  const start = phases.slice(0, open).reduce((n, p) => n + p.steps.length, 0);
  return (
    <div className="mt-12">
      <svg viewBox="0 0 1200 150" className="hidden w-full lg:block" fill="none" aria-hidden="true">
        <path d="M10 140C330 136 820 100 1190 10" stroke="#2a4664" strokeWidth="3" />
        <path pathLength={1} strokeDasharray="1" strokeDashoffset={1 - (open + 0.5) / 5} className="transition-[stroke-dashoffset] duration-1000 ease-out" d="M10 140C330 136 820 100 1190 10" stroke="var(--color-leaf)" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <div role="tablist" aria-label="Phases of the student journey" className="-mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:grid lg:grid-cols-5 lg:px-0"
        onKeyDown={(e) => {
          const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!move) return;
          const next = (open + move + phases.length) % phases.length;
          setOpen(next);
          document.getElementById(`phase-tab-${next}`)?.focus();
        }}>
        {phases.map((p, i) => (
          <button key={p.name} id={`phase-tab-${i}`} role="tab" type="button" aria-selected={i === open} aria-controls="phase-panel" tabIndex={i === open ? 0 : -1} onClick={() => setOpen(i)}
            className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-left font-display text-2xl transition-colors lg:px-0 lg:text-[1.9rem] ${i === open ? "border-leaf text-white" : "border-[#2a4664] text-[#9db3c9] hover:text-white"}`}>{p.name}</button>
        ))}
      </div>
      <div id="phase-panel" role="tabpanel" aria-labelledby={`phase-tab-${open}`} className="pt-9">
        <div key={open} className={moved ? "enter" : ""}>
          <p className="lead">{phase.line}</p>
          <ol start={start + 1} className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] lg:min-h-40">
            {phase.steps.map((s, i) => (
              <li key={s.title}>
                <h3 className="text-xl"><span className="mr-2 text-leaf">{start + i + 1}</span>{s.title}</h3>
                <p className="mt-2 text-[1rem] text-[#c4d3e2]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

const tone: Record<Delivery, string> = { direct: "bg-navy text-white", guided: "bg-sky text-deep", partner: "bg-[#f3ead8] text-[#5e4a1d]" };

/** Full timeline: the route fills and the aircraft climbs as the reader moves through all twenty steps. */
export function JourneyTimeline() {
  const track = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 55%", "end 55%"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const top = useTransform(smooth, (v) => `${v * 100}%`);
  const [show, setShow] = useState<Delivery | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-3" role="group" aria-label="Highlight steps by who provides them">
        {(Object.keys(deliveryLabels) as Delivery[]).map((k) => (
          <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(show === k ? null : k)}
            className={`max-w-xs flex-1 basis-60 rounded-lg border-[1.5px] p-4 text-left transition-colors ${show === k ? "border-navy" : "border-line hover:border-slate"}`}>
            <span className={`tag ${tone[k]}`}>{deliveryLabels[k].label}</span>
            <span className="mt-2 block text-[.97rem] leading-snug text-slate">{deliveryLabels[k].meaning}</span>
          </button>
        ))}
      </div>
      <div ref={track} className="relative mt-16 pl-11 md:pl-20">
        <span aria-hidden="true" className="absolute inset-y-0 left-3 w-1 rounded bg-line md:left-6" />
        <motion.span aria-hidden="true" className="absolute inset-y-0 left-3 w-1 origin-top rounded bg-leaf md:left-6" style={{ scaleY: calm ? 1 : smooth }} />
        {!calm && (
          <motion.svg aria-hidden="true" viewBox="-24 -24 48 48" className="absolute left-[-.4rem] z-10 -mt-6 size-12 rotate-90 md:left-[.4rem]" style={{ top }}>
            <path d="M20 0 13-3H5L-5-18h-5L-4-3l-9 .5L-17-8h-3l3 8-3 8h3l4-5.500 9 .5-6 15h5L5 3h8Z" fill="#fff" stroke="var(--color-navy)" strokeWidth="2.2" strokeLinejoin="round" />
          </motion.svg>
        )}
        {phases.map((p, pi) => {
          const start = phases.slice(0, pi).reduce((n, x) => n + x.steps.length, 0);
          return (
            <section key={p.name} aria-labelledby={`phase-${pi}`} className="pb-20 last:pb-4">
              <h2 id={`phase-${pi}`} className="h-section">{p.name}</h2>
              <p className="lead mt-2">{p.line}</p>
              <ol start={start + 1} className="mt-8 border-t">
                {p.steps.map((s, i) => (
                  <li key={s.title} className={`relative grid gap-x-10 gap-y-2 border-b py-6 transition-opacity duration-300 md:grid-cols-[1fr_1.4fr] ${show && show !== s.delivery ? "opacity-35" : ""}`}>
                    <span aria-hidden="true" className="absolute -left-[2.42rem] top-9 size-3.5 rounded-full border-[3px] border-white bg-leafink md:-left-[3.92rem]" />
                    <div>
                      <h3 className="h-sub"><span className="mr-2.5 text-leafink">{start + i + 1}</span>{s.title}</h3>
                      <span className={`tag mt-2.5 ${tone[s.delivery]}`}>{deliveryLabels[s.delivery].label}</span>
                    </div>
                    <div><p>{s.text}</p><p className="mt-2 text-slate"><strong className="font-semibold text-navy">Your part:</strong> {s.you}</p></div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
      <p className="mt-8 max-w-3xl text-slate">Universities decide admissions, governments decide visas, and lenders decide loans. Read our <Link href="/legal/disclaimer" className="font-semibold text-blue underline">Disclaimer</Link> for the details.</p>
    </>
  );
}
