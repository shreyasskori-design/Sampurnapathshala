import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: { absolute: "Admin | Sampurna Pathshala" }, robots: { index: false, follow: false },
  // Makes the dashboard installable as a separate staff app. See docs/STAFF_APP.md.
  manifest: "/staff/manifest.webmanifest", applicationName: "Sampurna Staff", appleWebApp: { capable: true, title: "Sampurna Staff", statusBarStyle: "default" },
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }], apple: "/staff/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#0a2540", width: "device-width", initialScale: 1, viewportFit: "cover" };
export const dynamic = "force-dynamic";
export default function AdminRoot({ children }: { children: React.ReactNode }) { return children; }
