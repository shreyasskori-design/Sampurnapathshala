import { addDays, channels, isOpen, startMonth, type Channel, type Milestones } from "./pipeline";
import type { EnquiryStatus } from "./site";

/** Turns leads and typed-in figures into the performance page. No database here, so the sums can be tested. */
export type LeadRow = Milestones & { createdAt: Date; status: EnquiryStatus; channel: string; signedUpOn: string | null; travelledOn: string | null; destination: string; intake: string; receivedInr: number | null; followUpOn: string | null };
export type Figure = { month: string; metric: string; value: number };
export type Target = { month: string; leads: string; qualified: string; counselled: string; applied: string; signups: string };
export const TARGET_START = "2026-12-26";

const indiaDay = (d: Date) => new Date(d.getTime() + 19_800_000).toISOString().slice(0, 10);
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const monthEnd = (m: string) => { const [y, n] = m.split("-").map(Number); return new Date(Date.UTC(y, n, 0)).toISOString().slice(0, 10); };
const ratio = (a: number, b: number) => (b ? a / b : null);

export function monthsBetween(from: string, to: string) {
  const list: string[] = [];
  let [y, m] = from.split("-").map(Number);
  for (; list.length < 60; m === 12 ? (y++, m = 1) : m++) {
    const month = `${y}-${String(m).padStart(2, "0")}`;
    if (month > to.slice(0, 7)) break;
    list.push(month);
  }
  return list;
}

/** Sign-ups that should exist by today: the monthly plan where there is one, otherwise a straight line to the deadline. */
export function expectedBy(today: string, goal: number, deadline: string, targets: Target[]) {
  if (today < TARGET_START) return 0;
  const plan = targets.filter((t) => Number(t.signups) > 0);
  if (!plan.length) return Math.min(goal, goal * ((days(TARGET_START, today) + 1) / (days(TARGET_START, deadline) + 1)));
  return plan.reduce((sum, t) => {
    const first = t.month === TARGET_START.slice(0, 7) ? TARGET_START : `${t.month}-01`, last = monthEnd(t.month);
    const share = today >= last ? 1 : today < first ? 0 : (days(first, today) + 1) / (days(first, last) + 1);
    return sum + Number(t.signups) * share;
  }, 0);
}

export function summarise(leads: LeadRow[], figures: Figure[], targets: Target[], goal: number, deadline: string, today: string) {
  const signups = leads.filter((l) => l.signedUpOn).length;
  const travelled = leads.filter((l) => l.travelledOn).length;
  const expected = expectedBy(today, goal, deadline, targets);
  const daysLeft = Math.max(0, days(today, deadline));
  const left = Math.max(0, goal - signups);
  // One whole student either way is noise while the numbers are small.
  const state = signups >= goal ? "reached" : signups >= Math.floor(expected) ? "on_track" : signups >= Math.floor(expected * 0.8) ? "close" : "behind";

  const spendOf = (match: (f: Figure) => boolean) => figures.filter((f) => f.metric.startsWith("spend:") && match(f)).reduce((n, f) => n + f.value, 0);
  const monthOf = (d: Date | null) => (d ? indiaDay(d).slice(0, 7) : "");
  const months = monthsBetween(TARGET_START, deadline).map((month) => {
    const n = (get: (l: LeadRow) => string) => leads.filter((l) => get(l) === month).length;
    return {
      month, target: targets.find((t) => t.month === month),
      leads: n((l) => monthOf(l.createdAt)), qualified: n((l) => monthOf(l.qualifiedAt)), counselled: n((l) => monthOf(l.counselledAt)),
      applied: n((l) => monthOf(l.appliedAt)), signups: n((l) => (l.signedUpOn ?? "").slice(0, 7)), spend: spendOf((f) => f.month === month),
    };
  });

  const reached: [string, number][] = [
    ["Enquiries", leads.length], ["Contacted", leads.filter((l) => l.contactedAt).length], ["Qualified", leads.filter((l) => l.qualifiedAt).length],
    ["Counselling completed", leads.filter((l) => l.counselledAt).length], ["Signed up for our services", signups],
    ["Application started", leads.filter((l) => l.appliedAt).length], ["Application submitted", leads.filter((l) => l.submittedAt).length],
    ["Offer received", leads.filter((l) => l.offerAt).length], ["Enrolled at university", leads.filter((l) => l.enrolledAt).length], ["Travelled to study", travelled],
  ];
  const funnel = reached.map(([name, n]) => ({ name, n, share: ratio(n, leads.length) }));

  const byChannel = (Object.keys(channels) as Channel[]).map((key) => {
    const own = leads.filter((l) => l.channel === key), spend = spendOf((f) => f.metric === `spend:${key}`);
    const qualified = own.filter((l) => l.qualifiedAt).length, won = own.filter((l) => l.signedUpOn).length;
    const received = own.reduce((n, l) => n + (l.receivedInr ?? 0), 0);
    return { key, name: channels[key], leads: own.length, qualified, signups: won, spend, received, perLead: spend ? ratio(spend, own.length) : null, perQualified: spend ? ratio(spend, qualified) : null, perSignup: spend ? ratio(spend, won) : null, returned: ratio(received, spend) };
  }).filter((c) => c.leads || c.spend).sort((a, b) => b.leads - a.leads);

  // Every start month a student has named, soonest first, then those who have not decided.
  const starts = new Map<string, LeadRow[]>();
  for (const l of leads) { const key = startMonth(l.intake) ?? ""; starts.set(key, [...(starts.get(key) ?? []), l]); }
  const byStart = [...starts].sort(([a], [b]) => (a || "9999").localeCompare(b || "9999")).map(([start, own]) => ({
    start, leads: own.length, qualified: own.filter((l) => l.qualifiedAt).length, applied: own.filter((l) => l.submittedAt).length, signups: own.filter((l) => l.signedUpOn).length, travelled: own.filter((l) => l.travelledOn).length,
    places: [...new Set(own.map((l) => l.destination).filter((d) => d && !/not (decided|sure)/i.test(d)))].sort(),
  }));

  const spend = spendOf(() => true), received = leads.reduce((n, l) => n + (l.receivedInr ?? 0), 0);
  const waits = leads.filter((l) => l.attemptedAt).map((l) => (l.attemptedAt!.getTime() - l.createdAt.getTime()) / 3_600_000).sort((a, b) => a - b);
  const open = leads.filter((l) => isOpen(l.status));
  return {
    target: { goal, deadline, signups, expected, daysLeft, left, perMonth: daysLeft ? (left / daysLeft) * 30.4 : null, state: state as "reached" | "on_track" | "close" | "behind" },
    travelled, months, funnel, byChannel, byStart,
    money: { spend, received, perLead: spend ? ratio(spend, leads.length) : null, perSignup: spend ? ratio(spend, signups) : null, returned: ratio(received, spend) },
    care: {
      waiting: open.filter((l) => !l.attemptedAt).length, late: open.filter((l) => l.followUpOn && l.followUpOn < today).length, noDate: open.filter((l) => !l.followUpOn).length,
      medianHours: waits.length ? waits[Math.floor((waits.length - 1) / 2)] : null, withinDay: ratio(waits.filter((h) => h <= 24).length, leads.filter((l) => l.attemptedAt || indiaDay(l.createdAt) < addDays(today, -1)).length),
    },
  };
}

/** Figures that other platforms hold, typed in once a month. */
export const spendMetrics: Record<string, string> = {
  "spend:google_ads": "Google Ads", "spend:meta_ads": "Meta Ads", "spend:whatsapp": "WhatsApp messages", "spend:email": "Email tool", "spend:event": "Events and fairs",
  "spend:college": "College visits and partners", "spend:content": "Design, video and content", "spend:software": "Software and other tools",
};
export const reachMetrics: Record<string, string> = {
  instagram_followers: "Instagram followers", facebook_followers: "Facebook followers", linkedin_followers: "LinkedIn followers", social_reach: "Social media reach", social_engagements: "Likes, comments, shares and saves", video_views: "Video views",
  search_impressions: "Google Search impressions", search_clicks: "Google Search clicks", visitors: "Website visitors", organic_visitors: "Visitors from search", paid_visitors: "Visitors from ads", email_sent: "Marketing emails sent", email_clicks: "Marketing email clicks", reviews: "Google reviews (total)",
};
export const figureMetrics = { ...spendMetrics, ...reachMetrics };
