"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap grid min-h-[60vh] content-center py-20">
      <h1 className="h-page">This page did not load</h1>
      <p className="lead mt-5 max-w-xl">The fault is on our side. Please try again. If it keeps happening, call us on <a href="tel:+918618334698" className="font-semibold text-blue">+91 86183 34698</a>.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8 w-fit">Try again</button>
    </div>
  );
}
