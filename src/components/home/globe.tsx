"use client";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GeometryCollection, Topology } from "topojson-specification";
import { ORIGIN, distanceFromHome, places } from "@/content/geo";

type Stop = { slug: string; name: string };
const HOME: [number, number] = [ORIGIN.lon, ORIGIN.lat];
const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const HOLD = 5200;

/**
 * The logo's globe, brought to life: navy continents on white, with the green swoosh
 * drawn as a real great-circle route from Bengaluru to the chosen city.
 */
export function Globe({ stops: all }: { stops: Stop[] }) {
  const stops = useMemo(() => all.filter((s) => places[s.slug]), [all]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const target = useRef(0);
  const select = useRef<(i: number) => void>(() => {});
  const stop = stops[index];
  const place = stop && places[stop.slug];

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !stops.length) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const projection = geoOrthographic().clipAngle(90).precision(0.9);
    const graticule = geoGraticule10();
    let land: GeoPermissibleObjects | null = null;
    let shapes: { id?: string | number; [k: string]: unknown }[] = [];
    let size = 0, ratio = 1, frame = 0, visible = true, dragging = false, started = 0, skip = false;
    // The sphere and map are kept as a picture while the globe is still, so the route costs little to animate.
    const base = document.createElement("canvas");
    const baseCtx = base.getContext("2d")!;
    const basePath = geoPath(projection, baseCtx);
    let baseKey = "";
    const font = getComputedStyle(el).fontFamily;
    let view: [number, number] = [-40, -22], fromView = view, toView = view;

    const middle = (i: number): [number, number] => {
      const p = places[stops[i].slug];
      const [lon, lat] = geoInterpolate(HOME, [p.lon, p.lat])(0.55);
      return [-lon, Math.max(-48, Math.min(28, -lat * 0.85))];
    };
    const resize = () => {
      ratio = Math.min(devicePixelRatio || 1, 2);
      size = el.clientWidth;
      el.width = el.height = base.width = base.height = Math.round(size * ratio);
      baseKey = "";
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      baseCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      projection.scale(size * 0.455).translate([size / 2, size / 2]);
      draw(performance.now());
    };
    /** A point on the route, lifted above the surface so the path reads as a flight. */
    const lifted = (at: (t: number) => [number, number], t: number, height: number) => {
      const p = at(t);
      const xy = projection.rotate([view[0], view[1]])(p);
      const r = projection.rotate();
      const shown = geoDistance(p, [-r[0], -r[1]]);
      const flat = xy ?? [size / 2, size / 2];
      const k = 1 + Math.sin(Math.PI * t) * height;
      // A gentle upward bow keeps routes that point at the viewer from looking like straight lines.
      return { x: size / 2 + (flat[0] - size / 2) * k, y: size / 2 + (flat[1] - size / 2) * k - Math.sin(Math.PI * t) * size * 0.05, front: shown < Math.PI / 2 };
    };

    function drawBase(chosenId: string | number) {
      const c = size / 2, R = projection.scale();
      baseCtx.clearRect(0, 0, size, size);
      const ball = baseCtx.createRadialGradient(c - R * 0.35, c - R * 0.45, R * 0.1, c, c, R);
      ball.addColorStop(0, "#ffffff"); ball.addColorStop(0.7, "#f3f9fe"); ball.addColorStop(1, "#cfe4f5");
      baseCtx.beginPath(); baseCtx.arc(c, c, R, 0, 7); baseCtx.fillStyle = ball; baseCtx.fill();
      baseCtx.beginPath(); basePath(graticule); baseCtx.strokeStyle = "rgba(5,101,168,.10)"; baseCtx.lineWidth = 1; baseCtx.stroke();
      if (!land) return;
      const ink = baseCtx.createLinearGradient(c - R, 0, c + R, 0);
      ink.addColorStop(0, "#0a2a55"); ink.addColorStop(0.55, "#0565a8"); ink.addColorStop(1, "#0a2a55");
      baseCtx.beginPath(); basePath(land); baseCtx.fillStyle = ink; baseCtx.fill();
      const highlight = shapes.find((s) => s.id === chosenId);
      if (highlight) { baseCtx.beginPath(); basePath(highlight as unknown as GeoPermissibleObjects); baseCtx.fillStyle = "#4fa3df"; baseCtx.fill(); }
    }

    function draw(now: number) {
      if (!ctx || !size) return;
      const age = now - started;
      const turn = still ? 1 : ease(Math.min(1, age / 1500));
      if (!dragging) {
        const dx = ((toView[0] - fromView[0] + 540) % 360) - 180;
        view = [fromView[0] + dx * turn, fromView[1] + (toView[1] - fromView[1]) * turn];
      }
      projection.rotate([view[0], view[1]]);
      const chosen = places[stops[target.current].slug];
      const c = size / 2;
      const key = [view[0].toFixed(3), view[1].toFixed(3), chosen.id, land ? 1 : 0].join();
      if (key !== baseKey) { drawBase(chosen.id); baseKey = key; }
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(base, 0, 0, size, size);
      const at = geoInterpolate(HOME, [chosen.lon, chosen.lat]);
      const height = 0.1 + 0.2 * (geoDistance(HOME, [chosen.lon, chosen.lat]) / Math.PI);
      const progress = still ? 1 : ease(Math.max(0, Math.min(1, (age - 700) / 2100)));
      if (progress > 0) {
        // A tapered ribbon: fine at the start, full in the middle, as in the logo.
        const n = 70, points = Array.from({ length: n + 1 }, (_, i) => lifted(at, (i / n) * progress, height));
        ctx.fillStyle = "#a5cd4f"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
        const left: number[][] = [], right: number[][] = [];
        points.forEach((p, i) => {
          if (!p.front && i > 0 && i < n) return;
          const a = points[Math.max(0, i - 1)], b = points[Math.min(n, i + 1)];
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const w = (0.8 + Math.sin(Math.PI * Math.min(1, (i / n) * 1.02)) * size * 0.0085);
          left.push([p.x - ((b.y - a.y) / len) * w, p.y + ((b.x - a.x) / len) * w]);
          right.push([p.x + ((b.y - a.y) / len) * w, p.y - ((b.x - a.x) / len) * w]);
        });
        ctx.beginPath();
        [...left, ...right.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath(); ctx.stroke(); ctx.fill();
        const tip = lifted(at, progress, height), before = lifted(at, Math.max(0, progress - 0.02), height);
        if (tip.front && progress < 1) {
          ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(Math.atan2(tip.y - before.y, tip.x - before.x)); ctx.scale(size / 520, size / 520);
          ctx.beginPath(); ctx.moveTo(20, 0);
          for (const [x, y] of [[13, -3], [5, -3], [-5, -18], [-10, -18], [-4, -3], [-13, -2.5], [-17, -8], [-20, -8], [-17, 0], [-20, 8], [-17, 8], [-13, 2.5], [-4, 3], [-10, 18], [-5, 18], [5, 3], [13, 3]]) ctx.lineTo(x, y);
          ctx.closePath(); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#0a2540"; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill(); ctx.restore();
        }
      }
      const dot = (lon: number, lat: number, label: string, fill: string, show: boolean, side: 1 | -1) => {
        const xy = projection([lon, lat]);
        const r = projection.rotate();
        if (!xy || !show || geoDistance([lon, lat], [-r[0], -r[1]]) > 1.45) return;
        ctx.beginPath(); ctx.arc(xy[0], xy[1], size * 0.0105, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.font = `600 ${Math.max(13, size * 0.0245)}px ${font}`;
        const w = ctx.measureText(label).width, h = Math.max(22, size * 0.043);
        const x = xy[0] + side * size * 0.024 + (side < 0 ? -w - 14 : 0), y = xy[1] + size * 0.012;
        ctx.fillStyle = "rgba(255,255,255,.94)"; ctx.beginPath(); ctx.roundRect(x, y, w + 14, h, 5); ctx.fill();
        ctx.fillStyle = "#0a2540"; ctx.textBaseline = "middle"; ctx.fillText(label, x + 7, y + h / 2 + 1);
      };
      const homeX = projection(HOME)?.[0] ?? c, destX = projection([chosen.lon, chosen.lat])?.[0] ?? c;
      const eastward = destX > homeX;
      dot(HOME[0], HOME[1], ORIGIN.city, "#0a2540", true, eastward && homeX < size * 0.6 ? -1 : homeX > size * 0.66 ? -1 : 1);
      dot(chosen.lon, chosen.lat, chosen.city, "#8fbb35", progress > 0.97, eastward && destX < size * 0.66 ? 1 : -1);
    }

    const loop = (now: number) => {
      frame = 0;
      if (skip && !dragging) skip = false;
      else { const begun = performance.now(); draw(now); skip = performance.now() - begun > 7; } // Halve the rate on slower devices.
      if (visible && (dragging || skip || now - started < 3100)) frame = requestAnimationFrame(loop);
    };
    const wake = () => { if (!frame && visible) frame = requestAnimationFrame(loop); };
    select.current = (i) => {
      target.current = i; fromView = view; toView = middle(i); started = performance.now();
      if (still) { view = toView; draw(started); } else wake();
    };

    const ro = new ResizeObserver(resize); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); io.observe(el);

    let grab: { x: number; y: number; view: [number, number] } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === "touch") return; grab = { x: e.clientX, y: e.clientY, view }; dragging = true; el.setPointerCapture(e.pointerId); setAuto(false); wake(); };
    const move = (e: PointerEvent) => { if (grab) { const k = 57 / projection.scale(); view = [grab.view[0] + (e.clientX - grab.x) * k, Math.max(-70, Math.min(70, grab.view[1] - (e.clientY - grab.y) * k))]; } };
    const up = () => { if (grab) { grab = null; dragging = false; fromView = toView = view; draw(performance.now()); } };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);

    let gone = false;
    const begin = () => void Promise.all([fetch("/world-110m.json").then((r) => r.json() as Promise<Topology>), import("topojson-client")]).then(([topology, { feature }]) => {
      if (gone) return;
      const all = feature(topology, topology.objects.countries as GeometryCollection);
      land = feature(topology, topology.objects.land as GeometryCollection);
      shapes = all.features as unknown as typeof shapes;
      // Start already facing the first route, so the page is not busy turning the globe while it loads.
      baseKey = ""; view = middle(target.current); select.current(target.current);
    }).catch(() => { /* The route and labels still draw without the map file. */ });
    const idle = "requestIdleCallback" in window ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 200);

    return () => {
      gone = true; if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number); else clearTimeout(idle); cancelAnimationFrame(frame); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
    };
  }, [stops]);

  useEffect(() => { select.current(index); }, [index]);
  useEffect(() => {
    if (!auto || stops.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex((i) => (i + 1) % stops.length); }, HOLD);
    return () => clearInterval(timer);
  }, [auto, stops.length]);

  if (!stop || !place) return null;
  return (
    <div className="hero-globe">
      <canvas ref={canvas} className="hero-canvas" role="img" aria-label={`Globe showing a route from India to ${place.city}`} />
      <div className="hero-ticket" onPointerEnter={() => setAuto(false)} onFocus={() => setAuto(false)}>
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-slate">India to {place.city}</p>
          <button type="button" className="text-sm font-semibold text-blue underline underline-offset-2" onClick={() => setAuto(!auto)}>{auto ? "Pause" : "Play"}</button>
        </div>
        <p className="font-display text-[1.75rem] leading-tight">{stop.name}</p>
        <p className="mt-1 text-slate">{distanceFromHome(place).toLocaleString("en-IN")} km from our Bengaluru office</p>
        <div className="mt-3 flex gap-1.5" role="group" aria-label="Choose a destination on the globe">
          {stops.map((s, i) => (
            <button key={s.slug} type="button" aria-label={s.name} title={s.name} aria-pressed={i === index} onClick={() => { setAuto(false); setIndex(i); }} className="group -my-2 flex-1 py-4">
              <span className={`block h-1 rounded transition-colors ${i === index ? "bg-leafink" : "bg-line group-hover:bg-slate"}`} />
            </button>
          ))}
        </div>
        <Link href={`/destinations/${stop.slug}`} className="link mt-2 inline-block font-semibold text-blue">See what studying there involves</Link>
      </div>
    </div>
  );
}
