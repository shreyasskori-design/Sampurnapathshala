import Link from "next/link";
import type { ReactNode } from "react";

export function Page({ title, intro, actions, children }: { title: string; intro?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return <><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-[2.1rem]">{title}</h1>{intro && <p className="mt-1.5 max-w-2xl text-slate">{intro}</p>}</div>{actions && <div className="flex flex-wrap gap-2">{actions}</div>}</div>{children}</>;
}
export function Table({ head, children, empty }: { head: string[]; children: ReactNode[]; empty: string }) {
  if (!children.length) return <p className="rounded-lg border border-dashed p-10 text-center text-slate">{empty}</p>;
  return <div className="overflow-x-auto rounded-lg border" tabIndex={0} role="region" aria-label="Results"><table className="w-full text-left text-[.98rem]"><thead className="bg-ivory"><tr>{head.map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody className="[&>tr]:border-t [&_td]:px-4 [&_td]:py-3 [&_td]:align-top">{children}</tbody></table></div>;
}
export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages < 2) return null;
  return <nav aria-label="Pages" className="mt-5 flex items-center gap-4">{page > 1 && <Link className="btn btn-line btn-sm" href={href(page - 1)}>Previous</Link>}<span className="text-slate">Page {page} of {pages}</span>{page < pages && <Link className="btn btn-line btn-sm" href={href(page + 1)}>Next</Link>}</nav>;
}
export const Card = ({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) => <section className={`rounded-lg border p-6 ${className}`}>{title && <h2 className="mb-4 text-2xl">{title}</h2>}{children}</section>;
