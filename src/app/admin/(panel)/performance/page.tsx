import { asc } from "drizzle-orm";
import { saveFigures } from "@/app/admin/actions";
import { Card, Page, Table } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { requireUser } from "@/lib/auth";
import { reachMetrics, spendMetrics, summarise } from "@/lib/performance";
import { getSettings } from "@/lib/settings";
import { formatDate, indianDay } from "@/lib/site";

const n = (v: number) => v.toLocaleString("en-IN");
const inr = (v: number | null) => (v === null ? "–" : `₹${n(Math.round(v))}`);
const pc = (v: number | null) => (v === null ? "–" : `${Math.round(v * 100)}%`);
const one = (v: number) => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
const verdict = {
  reached: ["Target reached", "bg-[#eef6dd] text-leafink"], on_track: ["On track", "bg-[#eef6dd] text-leafink"],
  close: ["Slightly behind", "bg-[#fbf6ea] text-navy"], behind: ["Behind plan", "bg-[#fbeceb] text-danger"],
} as const;

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return <li className="bg-white px-5 py-4"><p className="text-[.97rem] text-slate">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p>{note && <p className="text-sm text-slate">{note}</p>}</li>;
}

export default async function Performance({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireUser("performance");
  const e = t.enquiries;
  const [{ month: asked }, { targets }, leads, figures] = await Promise.all([
    searchParams, getSettings(),
    db.select({ createdAt: e.createdAt, status: e.status, channel: e.channel, signedUpOn: e.signedUpOn, travelledOn: e.travelledOn, destination: e.destination, intake: e.intake, receivedInr: e.receivedInr, followUpOn: e.followUpOn, attemptedAt: e.attemptedAt, contactedAt: e.contactedAt, qualifiedAt: e.qualifiedAt, counselledAt: e.counselledAt, appliedAt: e.appliedAt, submittedAt: e.submittedAt, offerAt: e.offerAt, enrolledAt: e.enrolledAt }).from(e),
    db.select().from(t.monthlyFigures).orderBy(asc(t.monthlyFigures.month)),
  ]);
  const today = indianDay();
  const r = summarise(leads, figures, targets.months, targets.goal, targets.deadline, today);
  const [word, tone] = verdict[r.target.state];
  const against = (actual: number, plan?: string) => <td className="whitespace-nowrap tabular-nums">{n(actual)}{plan ? <span className="text-slate"> of {n(Number(plan) || 0)}</span> : null}</td>;
  const month = r.months.some((m) => m.month === asked) ? asked! : (r.months.find((m) => m.month === today.slice(0, 7)) ?? r.months.at(-1))?.month ?? today.slice(0, 7);
  const typed = new Map(figures.filter((f) => f.month === month).map((f) => [f.metric, f.value]));
  const reachMonths = [...new Set(figures.filter((f) => f.metric in reachMetrics).map((f) => f.month))].slice(-6);
  const box = (key: string, name: string) => <label key={key} className="block font-semibold">{name}<input name={key} inputMode="numeric" defaultValue={typed.get(key) ?? ""} className="field mt-1.5 font-normal" /></label>;
  return (
    <Page title="Performance" intro="Progress towards the student target. Everything here is counted from saved leads and typed-in figures. Nothing is estimated except the plan.">
      <div className="space-y-6">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-slate">Students signed up for our services</p><p className="mt-1 font-display text-5xl">{n(r.target.signups)} <span className="text-2xl text-slate">of {n(r.target.goal)}</span></p></div>
            <p className={`rounded-md px-4 py-2 font-semibold ${tone}`}>{word}</p>
          </div>
          <div className="relative mt-5 h-3 rounded-full bg-sky" aria-hidden="true"><div className="h-full rounded-full bg-blue" style={{ width: `${Math.min(100, (r.target.signups / Math.max(1, r.target.goal)) * 100)}%` }} /><span className="absolute -top-1 h-5 w-0.5 bg-navy" style={{ left: `${Math.min(99.5, (r.target.expected / Math.max(1, r.target.goal)) * 100)}%` }} /></div>
          <p className="mt-4">The plan expects {one(r.target.expected)} by today, shown by the dark line. {r.target.daysLeft} days are left until {formatDate(targets.deadline)}.{r.target.left > 0 && r.target.perMonth !== null && ` Reaching the target needs about ${one(r.target.perMonth)} sign-ups a month from now on.`}</p>
          <p className="mt-4 border-t pt-4"><strong className="font-semibold">{n(r.travelled)} of {n(targets.sentGoal)}</strong> students have travelled to study abroad. The goal is for {formatDate(targets.sentDeadline)}.</p>
        </Card>
        <ul className="grid gap-px overflow-hidden rounded-lg border bg-line sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Waiting for a first contact" value={n(r.care.waiting)} />
          <Stat label="Late follow-ups" value={n(r.care.late)} />
          <Stat label="Usual time to first contact" value={r.care.medianHours === null ? "–" : `${one(r.care.medianHours)} hours`} note="Half of students waited less" />
          <Stat label="Contacted within 24 hours" value={pc(r.care.withinDay)} />
          <Stat label="Spent on marketing" value={inr(r.money.spend)} />
          <Stat label="Cost per lead" value={inr(r.money.perLead)} note="All spend, all leads" />
          <Stat label="Cost per sign-up" value={inr(r.money.perSignup)} />
          <Stat label="Income received" value={inr(r.money.received)} note={r.money.returned === null ? undefined : `₹${one(r.money.returned)} for each ₹1 spent`} />
        </ul>
        <section><h2 className="mb-4 text-2xl">Month by month, against the plan</h2>
          <Table head={["Month", "Leads", "Qualified", "Counselled", "Applications", "Sign-ups", "Spent"]} empty="Set the target's deadline in Settings.">{r.months.map((m) => <tr key={m.month}><th scope="row" className="whitespace-nowrap px-4 py-3 text-left font-semibold">{monthName(m.month)}</th>{against(m.leads, m.target?.leads)}{against(m.qualified, m.target?.qualified)}{against(m.counselled, m.target?.counselled)}{against(m.applied, m.target?.applied)}{against(m.signups, m.target?.signups)}<td className="tabular-nums">{inr(m.spend)}</td></tr>)}</Table>
          <p className="mt-3 text-slate">The plan&apos;s numbers are assumptions. Change them in Settings, under Student target.</p>
        </section>
        <section><h2 className="mb-4 text-2xl">By start month</h2>
          <Table head={["Wants to start", "Destinations", "Leads", "Qualified", "Sent to a university", "Sign-ups", "Travelled"]} empty="No leads yet.">{r.byStart.map((s) => <tr key={s.start} className="tabular-nums"><th scope="row" className="whitespace-nowrap px-4 py-3 text-left font-semibold">{s.start ? monthName(s.start) : "Not decided"}</th><td>{s.places.join(", ") || "Not given"}</td><td>{n(s.leads)}</td><td>{n(s.qualified)}</td><td>{n(s.applied)}</td><td>{n(s.signups)}</td><td>{n(s.travelled)}</td></tr>)}</Table>
        </section>
        <Card title="How far leads have come"><ol>{r.funnel.map((f) => <li key={f.name} className="grid items-center gap-x-5 gap-y-1 border-b py-2.5 last:border-0 sm:grid-cols-[15rem_1fr_6rem]"><span>{f.name}</span><span aria-hidden="true" className="h-3"><span className="block h-full rounded-r-[4px] bg-blue" style={{ width: `${(f.share ?? 0) * 100}%` }} /></span><span className="tabular-nums sm:text-right"><strong className="font-semibold">{n(f.n)}</strong> <span className="text-slate">{pc(f.share)}</span></span></li>)}</ol></Card>
        <section><h2 className="mb-4 text-2xl">Where students come from</h2>
          <Table head={["Source", "Leads", "Qualified", "Sign-ups", "Spent", "Cost per lead", "Cost per qualified", "Cost per sign-up", "Received"]} empty="No leads yet.">{r.byChannel.map((c) => <tr key={c.key} className="tabular-nums"><th scope="row" className="px-4 py-3 text-left font-semibold">{c.name}</th><td>{n(c.leads)}</td><td>{n(c.qualified)}</td><td>{n(c.signups)}</td><td>{inr(c.spend)}</td><td>{inr(c.perLead)}</td><td>{inr(c.perQualified)}</td><td>{inr(c.perSignup)}</td><td>{inr(c.received)}</td></tr>)}</Table>
        </section>
        {reachMonths.length > 0 && <section><h2 className="mb-4 text-2xl">Reach and visibility</h2><Table head={["Figure", ...reachMonths.map(monthName)]} empty="">{Object.entries(reachMetrics).filter(([k]) => figures.some((f) => f.metric === k)).map(([k, name]) => <tr key={k}><th scope="row" className="px-4 py-3 text-left font-semibold">{name}</th>{reachMonths.map((m) => { const v = figures.find((f) => f.metric === k && f.month === m)?.value; return <td key={m} className="tabular-nums">{v === undefined ? "–" : n(v)}</td>; })}</tr>)}</Table></section>}
        <Card title="Type in monthly figures">
          <form className="-mt-1 mb-6 flex flex-wrap items-end gap-3"><label className="block font-semibold">Month<select name="month" defaultValue={month} className="field mt-1.5 font-normal">{r.months.map((m) => <option key={m.month} value={m.month}>{monthName(m.month)}</option>)}</select></label><button className="btn btn-line btn-sm">Show</button></form>
          <ActionForm key={month} action={saveFigures} button={`Save ${monthName(month)}`} hidden={{ month }}>
            <p className="font-semibold">Money spent (₹, before GST)</p><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(spendMetrics).map(([k, v]) => box(k, v))}</div>
            <p className="pt-3 font-semibold">Read from each platform. Leave out what you cannot see.</p><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(reachMetrics).map(([k, v]) => box(k, v))}</div>
          </ActionForm>
        </Card>
      </div>
    </Page>
  );
}
