import { notFound } from "next/navigation";

/** Sends unknown addresses to not-found.tsx inside the normal site layout. */
export default function Missing() { notFound(); }
