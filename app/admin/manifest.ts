import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin/",
    name: "MatemboTech Inbox",
    short_name: "Matembo Inbox",
    description: "MatemboTech customer inquiry inbox",
    start_url: "/admin/inquiries",
    scope: "/admin/",
    display: "standalone",
    background_color: "#F8F7F4",
    theme_color: "#0057FF",
    icons: [
      {
        src: "/admin/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/admin/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/admin/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/admin/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
