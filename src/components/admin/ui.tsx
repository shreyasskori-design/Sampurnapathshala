"use client";
import { startTransition, useActionState, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import type { FormState } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/resources";

type Action = (s: FormState, f: FormData) => Promise<FormState>;
type Options = Record<string, { id: number | string; name: string }[]>;

const never = () => () => {};
/** Keeps fields locked until the page is interactive. A choice made earlier would be lost without warning. */
function Ready({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  return <fieldset disabled={!ready} className="contents">{children}</fieldset>;
}

export function Notice({ state }: { state: FormState }) {
  if (!state?.message) return null;
  return <p role={state.ok ? "status" : "alert"} className={`break-words rounded-md px-4 py-2.5 font-semibold ${state.ok ? "bg-[#eef6dd] text-leafink" : "bg-[#fbeceb] text-danger"}`}>{state.message}</p>;
}

/** A form with its own message area, used for every small admin action. */
export function ActionForm({ action, children, button, className = "", tone = "btn-primary", hidden = {} }: { action: Action; children?: ReactNode; button: string; className?: string; tone?: string; hidden?: Record<string, string | number> }) {
  const [state, run, busy] = useActionState(action, null);
  return (
    // Before the page is interactive the form still posts normally. Afterwards, submitting by hand keeps what was typed.
    <form action={run} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => run(data)); }} className={className}><Ready><div className="space-y-4">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {children}
      {state?.errors && <ul className="space-y-1 text-sm font-semibold text-danger">{Object.values(state.errors).map((e) => <li key={e}>{e}</li>)}</ul>}
      <Notice state={state} />
      <button disabled={busy} className={`btn btn-sm ${tone}`}>{busy ? "Working..." : button}</button>
    </div></Ready></form>
  );
}

function Rows({ field, value }: { field: Extract<Field, { type: "rows" }>; value: Record<string, string>[] }) {
  const [rows, setRows] = useState(value.map((r, i) => ({ key: i, r })));
  const [next, setNext] = useState(value.length);
  const set = (key: number, column: string, v: string) => setRows(rows.map((x) => (x.key === key ? { ...x, r: { ...x.r, [column]: v } } : x)));
  return (
    <div className="space-y-3">
      <input type="hidden" name={field.name} value={JSON.stringify(rows.map((x) => x.r))} />
      {rows.map(({ key, r }, i) => (
        <div key={key} className="flex flex-wrap items-end gap-3 rounded-md bg-ivory p-3">
          {field.columns.map((c) => <label key={c.key} className="min-w-44 flex-1 text-sm">{c.label}{c.key === "a" ? <textarea rows={3} className="field mt-1" value={r[c.key] ?? ""} onChange={(e) => set(key, c.key, e.target.value)} /> : <input type={c.type ?? "text"} className="field mt-1" value={r[c.key] ?? ""} onChange={(e) => set(key, c.key, e.target.value)} />}</label>)}
          <button type="button" className="btn btn-sm text-danger" onClick={() => setRows(rows.filter((x) => x.key !== key))}>Remove<span className="sr-only"> row {i + 1}</span></button>
        </div>
      ))}
      <button type="button" className="btn btn-line btn-sm" onClick={() => { setRows([...rows, { key: next, r: {} }]); setNext(next + 1); }}>Add a row</button>
    </div>
  );
}

function Control({ f, value, options, id, invalid }: { f: Field; value: unknown; options: Options; id: string; invalid: boolean }) {
  const common = { id, name: f.name, className: "field", "aria-invalid": invalid, "aria-describedby": `${id}-note` };
  switch (f.type) {
    case "textarea": return <textarea {...common} rows={4} defaultValue={String(value ?? "")} />;
    case "markdown": return <textarea {...common} rows={20} defaultValue={String(value ?? "")} className="field font-mono text-[.95rem]" />;
    case "lines": return <textarea {...common} rows={5} defaultValue={((value as string[]) ?? []).join("\n")} />;
    case "number": return <input {...common} inputMode="numeric" defaultValue={value == null ? "" : String(value)} />;
    case "date": return <input {...common} type="date" defaultValue={String(value ?? "")} />;
    case "datetime": return <input {...common} type="datetime-local" defaultValue={String(value ?? "")} />;
    case "select": return <select {...common} defaultValue={String(value ?? "")}>{!value && <option value="">Choose</option>}{Object.entries(f.options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>;
    case "reference": return <select {...common} defaultValue={value ? String(value) : ""}><option value="">{f.required ? "Choose" : "None"}</option>{(options[f.to] ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>;
    case "image": return <select {...common} defaultValue={String(value ?? "")}><option value="">No image</option>{(options.media ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>;
    case "multi": return <div className="flex flex-wrap gap-x-5 gap-y-2">{Object.entries(f.options).map(([k, v]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name={f.name} value={k} defaultChecked={((value as string[]) ?? []).includes(k)} className="size-4 accent-blue" />{v}</label>)}</div>;
    case "rows": return <Rows field={f} value={(value as Record<string, string>[]) ?? []} />;
    default: return <input {...common} type={f.type === "url" ? "url" : "text"} defaultValue={String(value ?? "")} />;
  }
}

/** Draws and submits any content type or settings group from its field list. */
export function RecordForm({ action, fields, values, options, hidden }: { action: Action; fields: Field[]; values: Record<string, unknown>; options: Options; hidden: Record<string, string | number> }) {
  const [state, run, busy] = useActionState(action, null);
  const base = useId();
  return (
    // Submitting by hand keeps what was typed when the server rejects a field.
    <form action={run} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => run(data)); }} className="grid gap-x-6 gap-y-5 md:grid-cols-2"><Ready>
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => {
        const id = `${base}-${f.name}`, error = state?.errors?.[f.name];
        const note = <div id={`${id}-note`}>{error ? <p className="mt-1 text-sm font-semibold text-danger">{error}</p> : f.help ? <p className="mt-1 text-sm text-slate">{f.help}</p> : null}</div>;
        if (f.type === "checkbox") return <div key={f.name} className="md:col-span-2"><label className="flex items-center gap-3 font-semibold"><input type="checkbox" name={f.name} defaultChecked={!!values[f.name]} aria-describedby={`${id}-note`} className="size-5 accent-blue" />{f.label}</label>{note}</div>;
        const group = f.type === "multi" || f.type === "rows";
        return <div key={f.name} role={group ? "group" : undefined} aria-labelledby={group ? `${id}-label` : undefined} className={f.wide ? "md:col-span-2" : ""}>{group ? <p id={`${id}-label`} className="mb-1.5 font-semibold">{f.label}</p> : <label htmlFor={id} className="mb-1.5 block font-semibold">{f.label}{f.required && <span className="text-slate"> (required)</span>}</label>}<Control f={f} value={values[f.name]} options={options} id={id} invalid={!!error} />{note}</div>;
      })}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t bg-white py-4 md:col-span-2"><button disabled={busy} className="btn btn-primary">{busy ? "Saving..." : "Save"}</button><Notice state={state} /></div>
    </Ready></form>
  );
}

export function Bars({ data, unit }: { data: { label: string; value: number; short?: string }[]; unit: string }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure>
      <p aria-hidden="true" className="h-6 text-[.95rem] text-slate">{at === null ? `Highest day: ${max === 1 && data.every((d) => !d.value) ? 0 : max} ${unit}` : `${data[at].label}: ${data[at].value} ${unit}`}</p>
      <div className="mt-2 flex h-36 items-end border-b border-slate" aria-hidden="true" onPointerLeave={() => setAt(null)}>
        {data.map((d, i) => <span key={d.label} onPointerEnter={() => setAt(i)} className="flex h-full flex-1 items-end px-px"><span className={`mx-auto block w-full max-w-5 rounded-t-[4px] ${at === i ? "bg-deep" : "bg-blue"}`} style={{ height: d.value ? `${Math.max(3, (d.value / max) * 100)}%` : 0 }} /></span>)}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between text-sm text-slate"><span>{data[0]?.label}</span><span>{data.at(-1)?.label}</span></div>
      <details className="mt-3 text-[.95rem]"><summary className="text-blue">Show as a table</summary><table className="mt-2 w-full max-w-sm"><tbody>{data.map((d) => <tr key={d.label} className="border-b"><th scope="row" className="py-1 text-left font-normal">{d.label}</th><td className="text-right tabular-nums">{d.value}</td></tr>)}</tbody></table></details>
    </figure>
  );
}
