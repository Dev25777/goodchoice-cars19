import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Good Choice Cars — Belagavi",
    short_name: "Good Choice",
    description: "Pre-owned cars in Belagavi. Buy, sell or exchange your car.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#08090B",
    theme_color: "#08090B",
    categories: ["shopping", "auto"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Browse cars", url: "/cars" },
      { name: "Sell your car", url: "/sell" },
      { name: "Contact", url: "/contact" },
    ],
  };
}
