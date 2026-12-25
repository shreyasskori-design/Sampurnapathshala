import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { clientIp, logError, looksHuman, rateLimit, sameOrigin } from "./security";

type Guard = { website: string; startedAt: number; turnstile: string };
export type ApiResult = { ok: true; message?: string; reference?: string } | { ok: false; message: string; fields?: Record<string, string> };

/** Shared pipeline for public forms: origin, size, rate limit, validation, spam checks, then the handler. */
export function publicForm<S extends z.ZodType<Guard>>(
  scope: string, schema: S, limit: { max: number; seconds: number }, handle: (data: z.output<S>) => Promise<ApiResult>,
) {
  return async (request: Request) => {
    const reply = (body: ApiResult, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
    if (!sameOrigin(request)) return reply({ ok: false, message: "This form can only be sent from our website." }, 403);
    if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ ok: false, message: "Unsupported format." }, 415);
    try {
      const raw = await request.text();
      if (raw.length > 20_000) return reply({ ok: false, message: "That message is too long. Please shorten it." }, 413);
      let json: unknown;
      try { json = JSON.parse(raw); } catch { return reply({ ok: false, message: "We could not read that form. Please try again." }, 400); }
      const parsed = schema.safeParse(json);
      if (!parsed.success) {
        const fields: Record<string, string> = {};
        for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
        return reply({ ok: false, message: "Please check the highlighted fields.", fields }, 422);
      }
      const ip = clientIp(request.headers);
      if (!(await rateLimit(scope, ip, limit.max, limit.seconds)))
        return reply({ ok: false, message: "Too many attempts from this connection. Please wait a few minutes, or call us." }, 429);
      if (!(await looksHuman(parsed.data as Guard, ip)))
        return reply({ ok: false, message: "We could not confirm this was sent by a person. Please wait a moment and send it again." }, 400);
      const result = await handle(parsed.data);
      return reply(result, result.ok ? 200 : 409);
    } catch (error) {
      await logError(scope, error);
      return reply({ ok: false, message: "Something went wrong on our side and your details were not saved. Please try again, or call us." }, 500);
    }
  };
}
