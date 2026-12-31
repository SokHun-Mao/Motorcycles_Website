import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MotoShop — Phnom Penh Moto Hub",
    short_name: "MotoShop",
    description:
      "Browse motorcycles in Cambodia. Inspect specs, colors, and get instant price & details via Telegram.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6efe2",
    theme_color: "#9b6f1c",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
