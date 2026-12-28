"use client";
import { useState } from "react";
import { levelName, levels } from "@/lib/site";

type Item = { id: number; title: string; level: string; duration: string; url: string; intakes: string[]; tuition: string };

/** Every course at one university, grouped by level, with a search box when the list is long. */
export function CourseList({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter((p) => words.every((w) => `${p.title} ${p.intakes.join(" ")}`.toLowerCase().includes(w)));
  const groups = Object.keys(levels).map((level) => ({ level, all: items.filter((p) => p.level === level).length, rows: found.filter((p) => p.level === level) })).filter((g) => g.all);
  const has = { starts: items.some((p) => p.intakes.length), tuition: items.some((p) => p.tuition), length: items.some((p) => p.duration) };
  return (
    <div className="mt-6">
      {items.length > 12 && (
        <div className="mb-6 max-w-md">
          <label htmlFor="course-search" className="mb-1.5 block font-semibold">Search {items.length} {items.some((p) => p.url) ? "courses" : "subjects"}</label>
          <input id="course-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={has.starts ? "For example, nursing or January" : "For example, computer"} className="field" />
          <p role="status" className="mt-1.5 text-slate">{words.length ? `${found.length} found` : ""}</p>
        </div>
      )}
      {groups.map((g, i) => (
        // The key opens every group with a result while someone is searching.
        <details key={`${g.level}-${words.length > 0}`} open={words.length ? g.rows.length > 0 : i === 0} className="border-t-2 border-navy">
          <summary className="cursor-pointer py-4 text-lg font-semibold">{levelName(g.level)} <span className="font-normal text-slate">({words.length ? `${g.rows.length} of ${g.all}` : g.all})</span></summary>
          {g.rows.length > 0 && (
            <div className="mb-6 max-h-[36rem] overflow-auto" tabIndex={0} role="region" aria-label={`${levelName(g.level)} list`}>
              <table className="w-full text-left max-sm:block">
                <thead className="sticky top-0 bg-ivory max-sm:sr-only"><tr className="border-b">
                  <th scope="col" className="py-2.5 pr-4 font-semibold">{items.some((p) => p.url) ? "Course" : "Subject"}</th>
                  {has.starts && <th scope="col" className="py-2.5 pr-4 font-semibold">Starts</th>}
                  {has.tuition && <th scope="col" className="py-2.5 pr-4 font-semibold">Tuition fee</th>}
                  {has.length && <th scope="col" className="py-2.5 pr-4 font-semibold">Length</th>}
                </tr></thead>
                <tbody className="max-sm:block">{g.rows.map((p) => (
                  <tr key={p.id} className="border-b align-top max-sm:block max-sm:py-3">
                    <td className="py-3 pr-4 max-sm:block max-sm:py-0">{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue underline underline-offset-2">{p.title}</a> : p.title}</td>
                    {has.starts && <td className="py-3 pr-4 max-sm:block max-sm:py-0.5"><span className="text-slate sm:hidden">Starts: </span>{p.intakes.join(", ") || "Ask us"}</td>}
                    {has.tuition && <td className="py-3 pr-4 max-sm:block max-sm:py-0.5"><span className="text-slate sm:hidden">Tuition fee: </span>{p.tuition || "Ask us"}</td>}
                    {has.length && <td className="py-3 pr-4 max-sm:block max-sm:py-0.5"><span className="text-slate sm:hidden">Length: </span>{p.duration || "Ask us"}</td>}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </details>
      ))}
    </div>
  );
}
