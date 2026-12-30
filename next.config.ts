import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

// A test copy on a temporary address must stay out of search engines, and so must the real site until launch.
const isTestCopy = process.env.NEXT_PUBLIC_SITE_URL && new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname !== "sampurnapathshala.com";
if (isTestCopy || process.env.HIDE_FROM_SEARCH === "true") securityHeaders.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Part of the key for cached content, so a new deployment never shows the previous one's pages.
  env: { BUILD_STAMP: String(Date.now()) },
  reactStrictMode: true,
  // Images uploaded in the admin panel are served by /media/[id].
  images: { formats: ["image/avif", "image/webp"], localPatterns: [{ pathname: "/**" }] },
  outputFileTracingIncludes: { "/**": ["./drizzle/**", "./src/content/seed/**", "./src/content/programmes/**", "./src/content/blog/**"] },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
  async redirects() {
    return [
      // Easy to say, print and send. Opens the review form of the Google Business Profile.
      { source: "/review", destination: "https://g.page/r/CVuVqIVnTbNPEAE/review", permanent: false },
      // These pages were for Bengaluru only until 30 December 2026. Posts and messages still link to the old addresses.
      { source: "/study-in-:country(uk|germany)-consultants-bangalore", destination: "/study-in-:country-consultants", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www.sampurnapathshala.com" }], destination: "https://sampurnapathshala.com/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
