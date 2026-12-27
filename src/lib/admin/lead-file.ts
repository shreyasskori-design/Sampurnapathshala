import { normalisePhone } from "@/lib/forms";

/** Reads a lead export from Meta, or a plain spreadsheet saved as CSV. No database here, so every rule can be tested. */
export type FileLead = { line: number; name: string; phone: string; email: string; city: string; destination: string; course: string; intake: string; message: string; utm: Record<string, string> };
export const MAX_LEADS = 500;

/** Meta exports are sometimes UTF-16 with tabs, and Excel in some regions writes semicolons. */
export function decode(bytes: Uint8Array) {
  const wide = bytes[0] === 0xff && bytes[1] === 0xfe;
  return new TextDecoder(wide ? "utf-16le" : "utf-8").decode(bytes);
}

export function parseCsv(input: string): string[][] {
  const source = input.replace(/^\uFEFF/, "");
  const top = source.split(/\r?\n/, 1)[0];
  const mark = [",", "\t", ";"].sort((a, b) => top.split(b).length - top.split(a).length)[0];
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (source[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === mark) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && source[i + 1] === "\n") i++; rows.push([...row, cell]); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

/** Column names are matched loosely, because every form words its questions differently. The first match wins. */
const columns = {
  phone: [/^(whatsapp|mobile|phone|contact)( (number|no))?$/, /whatsapp|mobile|phone/], email: [/^e ?mail/, /email/], name: [/^(full|student|student s)? ?name$/],
  city: [/^(city|location|town)$/, /which city/], destination: [/^(destination|country)$/, /which country|preferred country/], course: [/course|subject|program/], intake: [/intake|when .*start|start (month|date)/],
  asked: [/^(created time|created at|received|date)$/], campaign: [/^campaign name$/], ad: [/^ad name$/], form: [/^form name$/],
} as const;
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const words = (s: string) => plain(s).split(" ").filter((w) => w.length > 2);

export function readLeads(input: string): { leads: FileLead[]; problems: string[] } {
  const [head = [], ...rows] = parseCsv(input);
  const names = head.map(plain);
  const at = Object.fromEntries(Object.entries(columns).map(([key, tests]) => [key, tests.map((test) => names.findIndex((n) => test.test(n))).find((i) => i >= 0) ?? -1])) as Record<keyof typeof columns, number>;
  if (at.name < 0 || at.phone < 0) return { leads: [], problems: ["The first row must have a column for the name and one for the phone number."] };
  const leads: FileLead[] = [], problems: string[] = [];
  rows.forEach((row, i) => {
    if (row.every((c) => !c.trim())) return;
    const line = i + 2;
    const get = (key: keyof typeof columns, max: number) => (at[key] < 0 ? "" : (row[at[key]] ?? "").replace(/\s+/g, " ").trim().slice(0, max));
    const name = get("name", 100), phone = normalisePhone(get("phone", 40).replace(/^p:/, ""));
    if (name.length < 2) return void problems.push(`Row ${line}: no name.`);
    if (!phone) return void problems.push(`Row ${line}, ${name}: the phone number is not valid.`);
    const email = get("email", 200).toLowerCase(), course = get("course", 160), asked = new Date(get("asked", 40));
    // People often type their own name or email into the course box. The answer is still kept in the message.
    const useful = /\p{L}/u.test(course) && !course.includes("@") && !words(course).some((w) => words(name).includes(w));
    leads.push({
      line, name, phone, email: /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ? email : "", city: get("city", 80), destination: get("destination", 160), course: useful ? course : "", intake: get("intake", 80),
      message: [
        at.asked >= 0 && !Number.isNaN(asked.getTime()) ? `Asked on ${asked.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}.` : "",
        get("form", 120) && `Form: ${get("form", 120)}.`, course && !useful ? `Course answer: ${course}` : "",
      ].filter(Boolean).join("\n"),
      utm: Object.fromEntries([["utm_campaign", get("campaign", 120)], ["utm_content", get("ad", 120)]].filter(([, v]) => v)),
    });
  });
  if (leads.length > MAX_LEADS) return { leads: [], problems: [`The file has ${leads.length} leads. Upload at most ${MAX_LEADS} at a time.`] };
  if (!leads.length && !problems.length) problems.push("The file has no leads in it.");
  return { leads, problems };
}
