import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, t } from "@/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return new Response("Not found", { status: 404 });
  const [file] = await db.select({ data: t.media.data, mime: t.media.mime }).from(t.media).where(eq(t.media.id, id.data));
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), { headers: { "Content-Type": file.mime, "Cache-Control": "public, max-age=31536000, immutable" } });
}
