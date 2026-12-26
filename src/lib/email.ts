import "server-only";
import { and, eq, lte } from "drizzle-orm";
import nodemailer from "nodemailer";
import { db, t } from "@/db";
import { logError } from "./security";
import { COMPANY_NAME, SITE_URL } from "./site";

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Row = [label: string, value: string];
export type Message = {
  to: string; replyTo?: string; subject: string; heading: string; paragraphs: string[]; rows?: Row[];
  button?: { label: string; url: string }; unsubscribeUrl?: string;
};

export function renderEmail(m: Message) {
  const p = m.paragraphs.map((x) => `<p style="margin:0 0 16px">${escapeHtml(x)}</p>`).join("");
  const rows = (m.rows ?? []).filter(([, v]) => v);
  const table = rows.length
    ? `<table role="presentation" width="100%" style="border-collapse:collapse;margin:8px 0 20px">${rows.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #dfe7ee;color:#52677a;vertical-align:top;width:38%">${escapeHtml(k)}</td><td style="padding:8px 0;border-bottom:1px solid #dfe7ee">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`
    : "";
  const button = m.button ? `<p style="margin:24px 0"><a href="${escapeHtml(m.button.url)}" style="background:#0565A8;color:#fff;text-decoration:none;padding:13px 24px;border-radius:6px;display:inline-block">${escapeHtml(m.button.label)}</a></p>` : "";
  const unsubscribe = m.unsubscribeUrl ? `<br><a href="${escapeHtml(m.unsubscribeUrl)}" style="color:#52677a">Unsubscribe</a>` : "";
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#EAF4FC;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#102A43"><table role="presentation" width="100%"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" style="max-width:580px;background:#fff;border-radius:10px"><tr><td style="padding:26px 32px 0"><img src="${SITE_URL}/brand/logo-email.png" width="190" alt="Sampurna Pathshala" style="display:block;border:0"></td></tr><tr><td style="padding:24px 32px 30px"><h1 style="font-family:Georgia,serif;font-weight:normal;font-size:26px;line-height:1.25;margin:0 0 18px">${escapeHtml(m.heading)}</h1>${p}${table}${button}</td></tr></table><p style="font-size:13px;color:#52677a;max-width:560px;margin:18px auto 0">${COMPANY_NAME}, Bengaluru, India${unsubscribe}</p></td></tr></table></body></html>`;
  const text = [m.heading, "", ...m.paragraphs, "", ...rows.map(([k, v]) => `${k}: ${v}`), m.button ? `\n${m.button.label}: ${m.button.url}` : "", `\n${COMPANY_NAME}`, m.unsubscribeUrl ? `Unsubscribe: ${m.unsubscribeUrl}` : ""].join("\n");
  return { html, text };
}

type Tx = Pick<typeof db, "insert">;

/** Stores the message. Sending happens later, so a mail outage never affects the lead itself. */
export async function queueEmail(tx: Tx, m: Message, options: { dedupeKey?: string; delayMinutes?: number; once?: boolean } = {}) {
  const values = {
    dedupeKey: options.dedupeKey, recipient: m.to, replyTo: m.replyTo, subject: m.subject.replace(/[\r\n]+/g, " ").slice(0, 200), ...renderEmail(m),
    nextAttemptAt: new Date(Date.now() + (options.delayMinutes ?? 0) * 60_000),
  };
  // "once" leaves an earlier message with the same key alone, even after it has been sent.
  if (options.once) return void (await tx.insert(t.emailOutbox).ignore().values(values));
  const query = tx.insert(t.emailOutbox).values(values);
  if (options.dedupeKey) {
    await query.onDuplicateKeyUpdate({ set: { ...values, status: "queued", attempts: 0 } });
  } else await query;
}

/** Without a password for the SMTP user nothing is tried, so messages wait in the queue instead of using up their attempts. */
export const mailProvider = () =>
  process.env.RESEND_API_KEY ? "resend" : process.env.SMTP_HOST && (!process.env.SMTP_USER || process.env.SMTP_PASSWORD) ? "smtp" : null;

async function deliver(m: Pick<typeof t.emailOutbox.$inferSelect, "id" | "createdAt" | "recipient" | "replyTo" | "subject" | "html" | "text">) {
  const from = process.env.MAIL_FROM ?? "Sampurna Pathshala <info@sampurnapathshala.com>";
  if (process.env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `outbox-${m.id}-${m.createdAt.getTime()}` },
      body: JSON.stringify({ from, to: m.recipient, reply_to: m.replyTo ?? undefined, subject: m.subject, html: m.html, text: m.text }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
    return;
  }
  const port = Number(process.env.SMTP_PORT ?? 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465, connectionTimeout: 10_000, socketTimeout: 15_000,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
  });
  await transport.sendMail({ from, to: m.recipient, replyTo: m.replyTo ?? undefined, subject: m.subject, html: m.html, text: m.text });
}

/** Sends at once and keeps no copy, for messages that hold a private link. */
export const sendNow = (m: Message) => deliver({ id: 0, createdAt: new Date(), recipient: m.to, replyTo: m.replyTo ?? null, subject: m.subject, ...renderEmail(m) });

/** Sends due messages. Each row is claimed first so two workers never send the same one. */
export async function processOutbox(limit = 20) {
  if (!mailProvider()) return { sent: 0, failed: 0, skipped: "No email provider is configured" };
  const candidates = await db.select().from(t.emailOutbox)
    .where(and(eq(t.emailOutbox.status, "queued"), lte(t.emailOutbox.nextAttemptAt, new Date()))).orderBy(t.emailOutbox.id).limit(limit);
  let sent = 0, failed = 0;
  for (const message of candidates) {
    // Only the worker whose update still matches the row it read may send it.
    const attempts = message.attempts + 1;
    const [claim] = await db.update(t.emailOutbox).set({ attempts, nextAttemptAt: new Date(Date.now() + 120_000 * 3 ** message.attempts) })
      .where(and(eq(t.emailOutbox.id, message.id), eq(t.emailOutbox.status, "queued"), eq(t.emailOutbox.attempts, message.attempts), lte(t.emailOutbox.nextAttemptAt, new Date())));
    if (!claim.affectedRows) continue;
    try {
      await deliver(message);
      await db.update(t.emailOutbox).set({ status: "sent", sentAt: new Date(), lastError: null }).where(eq(t.emailOutbox.id, message.id));
      sent++;
    } catch (error) {
      failed++;
      const lastError = error instanceof Error ? error.message.slice(0, 500) : "Unknown error";
      await db.update(t.emailOutbox).set({ status: attempts >= 6 ? "failed" : "queued", lastError }).where(eq(t.emailOutbox.id, message.id));
      await logError("email", error);
    }
  }
  return { sent, failed };
}
