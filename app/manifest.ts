import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RUC Training Department",
    short_name: "RUC Training",
    description: "Redeemer’s University Chapel of Power Training Department portal.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "en-NG",
    categories: ["education", "lifestyle"],
    prefer_related_applications: false,
    icons: [
      {
        src: "/images/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Student sign in",
        short_name: "Sign in",
        url: "/auth/login",
        icons: [{ src: "/images/pwa-icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Create an account",
        short_name: "Sign up",
        url: "/auth/sign-up",
        icons: [{ src: "/images/pwa-icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
