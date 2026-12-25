import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

const icon = (name: string, size: number, purpose: "any" | "maskable") => ({ src: `/images/icons/${name}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    start_url: "/",
    name: profile.name,
    short_name: "Mohsin",
    description: `The portfolio of ${profile.name}, ${profile.jobTitle}.`,
    display: "standalone",
    background_color: "#0A1113",
    theme_color: "#0A1113",
    icons: [icon("app-192", 192, "any"), icon("app-512", 512, "any"), icon("app-maskable-192", 192, "maskable"), icon("app-maskable-512", 512, "maskable")],
    shortcuts: [
      { name: "Projects", url: "/project" },
      { name: "Contact", url: "/contact" },
    ],
  };
}
