import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "Sampurna Pathshala", short_name: "Sampurna", description: "Overseas education guidance for students across India", start_url: "/", display: "browser", background_color: "#ffffff", theme_color: "#0a2540",
    icons: [{ src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] };
}
