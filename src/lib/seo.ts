import type { Metadata } from "next";
import { education } from "@/content/experience";
import { profile, socials } from "@/content/profile";

export const SITE_URL = "https://mohsinfarooq.vercel.app";

export const routes = ["/", "/project", "/stack", "/experience", "/contact"] as const;
export type Route = (typeof routes)[number];

const text: Record<Route, { title: string; description: string }> = {
  "/": {
    title: `${profile.name}, ${profile.jobTitle}`,
    description: "Software developer with 4+ years of experience building responsive web apps with Angular and TypeScript. See my projects, stack and experience.",
  },
  "/project": {
    title: "Projects by Mohsin Farooq",
    description: "A full-stack sports season platform, the Weatherly360 weather app and an instant QR code generator, with source code.",
  },
  "/stack": {
    title: "Tech stack: Mohsin Farooq",
    description: "The languages, frameworks and tools I use, including Angular, TypeScript, RxJS, Java, Spring Boot, Nx, Docker and Cypress.",
  },
  "/experience": {
    title: "Experience: Mohsin Farooq, Frontend Engineer",
    description: "Frontend Engineer at Cyberspark, building enterprise Angular apps for incident management, device monitoring and asset administration.",
  },
  "/contact": {
    title: "Contact Mohsin Farooq",
    description: "Get in touch with Mohsin Farooq about a role, a project or a question, by form, email or LinkedIn.",
  },
};

export const absolute = (path: string) => (path === "/" ? SITE_URL : SITE_URL + path);

export function pageMetadata(route: Route): Metadata {
  const { title, description } = text[route];
  const url = absolute(route);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: profile.name, locale: "en", url, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Who the site is about, for search engines. */
export function personJsonLd() {
  const { name, jobTitle, photo, location } = profile;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle,
    url: SITE_URL,
    image: absolute(photo),
    worksFor: { "@type": "Organization", name: "Cyberspark" },
    alumniOf: { "@type": "CollegeOrUniversity", name: education.org },
    ...(location && { homeLocation: { "@type": "Place", name: `${location.city}, ${location.country}` } }),
    sameAs: socials.map((s) => s.href),
  }).replace(/</g, "\\u003c");
}
