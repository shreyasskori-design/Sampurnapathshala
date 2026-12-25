import Image from "next/image";

export default function Loading() {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="status">
      <Image src="/brand/mark-on-light.svg" alt="" width={84} height={101} unoptimized className="animate-[shimmer_1.4s_ease-in-out_infinite]" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
