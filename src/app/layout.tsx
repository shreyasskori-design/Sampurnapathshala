import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BRAND, SITE_URL } from "@/lib/site";
import "./globals.css";

const marcellus = localFont({ src: "../fonts/marcellus-latin-400-normal.woff2", weight: "400", variable: "--font-marcellus", display: "swap" });
const hanken = localFont({ src: "../fonts/hanken-grotesk-latin-wght-normal.woff2", weight: "100 900", variable: "--font-hanken", display: "swap" });

const title = "Overseas Education Consultants in India | Sampurna Pathshala";
const description = "Free study abroad guidance for students across India, online or in Bengaluru: courses, university applications, scholarships, visa papers and departure.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${BRAND}` },
  description,
  applicationName: BRAND,
  // A file in public, not manifest.ts, because that would also replace the staff app's own manifest.
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", siteName: BRAND, locale: "en_IN", title, description, images: [{ url: "/brand/share.png", width: 1200, height: 630, alt: BRAND }] },
  twitter: { card: "summary_large_image", title, description, images: ["/brand/share.png"] },
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/brand/favicon.svg", type: "image/svg+xml" }] },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${marcellus.variable} ${hanken.variable}`}>
      <body>{children}</body>
    </html>
  );
}
