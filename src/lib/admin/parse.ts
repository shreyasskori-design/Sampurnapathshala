import type { Field } from "./resources";

export type Errors = Record<string, string>;
const istParts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, hourCycle: "h23" });
/** A stored moment as the value of a datetime-local input, in Indian time. */
export function toIstInput(value: Date | string | null) {
  if (!value) return "";
  const p = Object.fromEntries(istParts.formatToParts(new Date(value)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
const okUrl = (v: string) => { try { return ["https:", "http:"].includes(new URL(v).protocol); } catch { return false; } };
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Turns a submitted form into typed values, using the same field list that drew the form. */
export function parseForm(fields: Field[], form: FormData) {
  const values: Record<string, unknown> = {};
  const errors: Errors = {};
  for (const f of fields) {
    const raw = String(form.get(f.name) ?? "").trim();
    const fail = (m: string) => { errors[f.name] = m; };
    if (f.required && !raw) { fail("This is required"); continue; }
    if (raw.length > 100_000) { fail("This is too long"); continue; }
    switch (f.type) {
      case "checkbox": values[f.name] = form.get(f.name) === "on"; break;
      case "multi": values[f.name] = form.getAll(f.name).map(String).filter((v) => v in f.options); break;
      case "select": if (raw && !(raw in f.options)) fail("Choose from the list"); else values[f.name] = raw; break;
      case "reference": if (raw && !/^\d{1,9}$/.test(raw)) fail("Choose from the list"); else values[f.name] = raw ? Number(raw) : null; break;
      case "number": if (raw && !/^\d{1,9}$/.test(raw)) fail("Use a whole number"); else values[f.name] = raw ? Number(raw) : null; break;
      case "date": if (raw && !isDate(raw)) fail("Use a valid date"); else values[f.name] = raw || null; break;
      case "datetime": { const d = raw ? new Date(`${raw}:00+05:30`) : null; if (d && Number.isNaN(d.getTime())) fail("Use a valid date and time"); else values[f.name] = d; break; }
      case "url": if (raw && !okUrl(raw)) fail("Start the link with https://"); else values[f.name] = raw; break;
      case "link": if (raw && !/^\/(?![/\\])/.test(raw) && !okUrl(raw)) fail("Use a page such as /scholarships, or a link that starts with https://"); else values[f.name] = raw; break;
      case "image": if (raw && !/^\/(media|images)\/[\w.-]+$/.test(raw)) fail("Choose an uploaded image"); else values[f.name] = raw || null; break;
      case "lines": values[f.name] = raw.split("\n").map((x) => x.trim()).filter(Boolean); break;
      case "rows": {
        try {
          const list = JSON.parse(raw || "[]") as Record<string, string>[];
          const rows = list.map((r) => Object.fromEntries(f.columns.map((c) => [c.key, String(r[c.key] ?? "").trim()]))).filter((r) => Object.values(r).some(Boolean));
          for (const r of rows) for (const c of f.columns) if (r[c.key] && ((c.type === "url" && !okUrl(r[c.key])) || (c.type === "date" && !isDate(r[c.key])))) fail(`Check “${c.label}” in this list`);
          values[f.name] = rows;
        } catch { fail("Could not read this list"); }
        break;
      }
      default:
        if (f.name === "slug" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(raw)) fail("Use small letters, numbers and hyphens");
        else values[f.name] = raw;
    }
  }
  return { values, errors };
}

/** Rules that protect the public from an untrue claim. */
export function publishingRules(resource: string, v: Record<string, unknown>): Errors {
  const e: Errors = {};
  if (resource === "universities") {
    if (v.relationship === "partner" && !v.partnerVerifiedOn) e.partnerVerifiedOn = "An official partner needs the date its agreement was verified";
    if (v.relationship === "partner" && !v.partnerEvidence) e.partnerEvidence = "Say what proves the agreement";
    if (typeof v.tuitionMin === "number" && typeof v.tuitionMax === "number" && v.tuitionMax < v.tuitionMin) e.tuitionMax = "This is lower than the lowest fee";
    if ((v.tuitionMin != null || v.tuitionMax != null) && !v.currency) e.currency = "Add the currency for these fees";
  }
  if (resource === "testimonials" && v.published && !v.permissionOnFile) e.permissionOnFile = "Record the student's written permission before this goes live";
  if (resource === "banners" && v.linkUrl && !v.linkLabel) e.linkLabel = "Say what the link does, such as “See the details”";
  if (resource === "banners" && v.endsAt && v.startsAt && (v.endsAt as Date) <= (v.startsAt as Date)) e.endsAt = "This is before the start";
  // A page cannot be marked as approved while it still holds open points in square brackets.
  const open = resource === "legal" && v.reviewed ? /\[[^\]]+\](?!\()/.exec(String(v.body)) : null;
  if (open) e.reviewed = `Settle this open point first: ${open[0].slice(0, 120)}`;
  if (resource === "events" && v.mode === "in_person" && !v.location) e.location = "Add the address";
  if (resource === "events" && v.endsAt && v.startsAt && (v.endsAt as Date) <= (v.startsAt as Date)) e.endsAt = "This is before the start";
  return e;
}
