import Image from "next/image";
import { PageHero } from "@/components/ui/bits";
import { photos } from "@/content/photos";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/photo-credits", "Photo credits", "The photographers, sources and licences behind the pictures on the Sampurna Pathshala website, with a link to each original.");

export default function PhotoCredits() {
  return (
    <>
      <PageHero title="Photo credits" crumbs={[{ name: "Photo credits", href: "/photo-credits" }]} lead="Thank you to the photographers who share their work. Each picture was cropped and resized for this site. None of them shows our own students or a partner university." />
      <ul className="wrap grid gap-x-14 gap-y-10 py-16 md:grid-cols-2">
        {photos.map((p) => (
          <li key={p.src} className="grid grid-cols-[7rem_1fr] gap-5 sm:grid-cols-[11rem_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src={p.src} alt="" fill sizes="11rem" className="object-cover" /></div>
            <div>
              <h2 className="h-sub">{p.caption}</h2>
              <p className="mt-1 text-slate">By {p.author}</p>
              <p className="mt-2 flex flex-wrap gap-x-5"><a href={p.source} target="_blank" rel="noopener noreferrer" className="link text-blue">Original picture</a>{p.licenceUrl ? <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer" className="link text-blue">{p.licence}</a> : <span>{p.licence}</span>}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
