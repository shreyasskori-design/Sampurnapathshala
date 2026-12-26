"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ConsultButton } from "./consult";

const links = [
  ["Universities", "/universities"], ["Courses", "/courses"], ["Services", "/services"],
  ["Scholarships", "/scholarships"], ["Guides", "/blog"], ["About", "/about"],
] as const;
const more = [["Our process", "/journey"], ["Events", "/events"], ["Contact", "/contact"]] as const;

export function Header({ countries }: { countries: { slug: string; name: string; capital: string }[] }) {
  const pathname = usePathname();
  const [panel, setPanel] = useState(false);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) { setSeen(pathname); setPanel(false); setMenu(false); }

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!panel && !menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setPanel(false); setMenu(false); root.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus(); } };
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setPanel(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); };
  }, [panel, menu]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [menu]);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const item = "relative py-2 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-leafink after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100";

  return (
    <header ref={root} className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${solid || panel || menu ? "bg-white shadow-[0_1px_0_var(--color-line)]" : "bg-white"}`}>
      <div className="wrap flex h-[4.75rem] items-center justify-between gap-6 lg:h-[5.5rem] lg:gap-4">
        <Link href="/" aria-label="Sampurna Pathshala, home" className="shrink-0">
          <Image src="/brand/logo-compact-on-light.svg" alt="" width={129} height={76} priority unoptimized className="h-[3.7rem] w-auto lg:h-[4.6rem]" />
        </Link>
        <nav aria-label="Main" className="hidden shrink-0 items-center gap-[clamp(.7rem,3.4vw-1.6rem,2rem)] whitespace-nowrap text-[clamp(.93rem,1.3vw,1.02rem)] font-medium lg:flex">
          <button type="button" aria-expanded={panel} aria-controls="destinations-panel" aria-current={active("/destinations") ? "page" : undefined} onClick={() => setPanel(!panel)} className={`${item} flex items-center gap-1`}>
            Destinations <ChevronDown aria-hidden="true" size={17} className={`transition-transform ${panel ? "rotate-180" : ""}`} />
          </button>
          {links.map(([name, href]) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={item}>{name}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ConsultButton className="btn btn-primary btn-sm hidden whitespace-nowrap sm:inline-flex lg:max-xl:px-3" />
          <button type="button" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)} className="grid size-12 place-items-center rounded-md lg:hidden">
            <span className="sr-only">{menu ? "Close menu" : "Open menu"}</span>{menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="destinations-panel" hidden={!panel} className="enter absolute inset-x-0 top-full hidden border-t bg-white shadow-[0_30px_50px_-30px_rgb(10_37_64/.35)] lg:block [&[hidden]]:hidden">
        <div className="wrap grid grid-cols-[1fr_auto] gap-12 py-10">
          <ul className="columns-3 gap-10 xl:columns-4">
            {countries.map((c) => (
              <li key={c.slug} className="break-inside-avoid">
                <Link href={`/destinations/${c.slug}`} className="group block rounded-md px-3 py-2 hover:bg-sky"><span className="font-display text-xl">{c.name}</span></Link>
              </li>
            ))}
          </ul>
          <div className="max-w-60 border-l pl-10">
            <p className="text-slate">Not sure where to start?</p>
            <Link href="/destinations" className="link mt-3 inline-block font-semibold text-blue">Compare all destinations</Link>
          </div>
        </div>
      </div>

      <div id="mobile-menu" hidden={!menu} className="absolute inset-x-0 top-full h-[calc(100dvh-4.75rem)] overflow-y-auto bg-white lg:hidden [&[hidden]]:hidden" data-lenis-prevent>
        <nav aria-label="Mobile" className="wrap pb-28 pt-4">
          <ul>
            {[["Destinations", "/destinations"] as const, ...links, ...more].map(([name, href], i) => (
              <li key={href} className="enter border-b" style={{ "--d": `${i * 35}ms` } as React.CSSProperties}>
                <Link href={href} aria-current={active(href) ? "page" : undefined} className="block py-3.5 font-display text-[1.6rem] aria-[current=page]:text-blue">{name}</Link>
              </li>
            ))}
          </ul>
          <ConsultButton className="btn btn-primary mt-7 w-full" />
        </nav>
      </div>
    </header>
  );
}
