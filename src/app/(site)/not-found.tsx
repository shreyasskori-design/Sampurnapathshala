import Link from "next/link";

export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <div className="wrap grid min-h-[60vh] content-center py-20">
      <h1 className="h-page max-w-[16ch]">This route does not go anywhere</h1>
      <p className="lead mt-5 max-w-xl">The page may have moved, or the address may be mistyped.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/" className="btn btn-primary">Go home</Link><Link href="/destinations" className="btn btn-line">Study destinations</Link><Link href="/universities" className="btn btn-line">University search</Link></div>
    </div>
  );
}
