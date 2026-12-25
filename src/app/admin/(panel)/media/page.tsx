import { desc } from "drizzle-orm";
import { deleteImage, uploadImage } from "@/app/admin/actions";
import { Card, Page } from "@/components/admin/bits";
import { ActionForm } from "@/components/admin/ui";
import { db, t } from "@/db";
import { requireUser } from "@/lib/auth";

export default async function Media() {
  await requireUser("content");
  const files = await db.select({ id: t.media.id, filename: t.media.filename, width: t.media.width, height: t.media.height }).from(t.media).orderBy(desc(t.media.createdAt));
  return (
    <Page title="Media" intro="Upload only photos you own or have a licence to use.">
      <Card title="Upload an image" className="max-w-xl"><ActionForm action={uploadImage} button="Upload"><input name="file" type="file" required accept="image/jpeg,image/png,image/webp" aria-label="Image file" className="field" /><p className="text-sm text-slate">JPG, PNG or WebP, up to 5 MB. Location data is removed.</p></ActionForm></Card>
      {/* eslint-disable-next-line @next/next/no-img-element -- small previews of files already stored at a fixed size */}
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{files.map((f) => <li key={f.id} className="overflow-hidden rounded-lg border"><img src={`/media/${f.id}`} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" /><div className="p-3 text-sm"><p className="truncate font-semibold">{f.filename}</p><p className="text-slate">{f.width} × {f.height}</p><form action={deleteImage}><input type="hidden" name="id" value={f.id} /><button className="mt-1 font-semibold text-danger underline">Delete<span className="sr-only"> {f.filename}</span></button></form></div></li>)}</ul>
    </Page>
  );
}
