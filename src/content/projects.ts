import type { PictureName } from "./types";

export interface Project {
  name: string;
  description: string;
  tech: string[];
  picture: PictureName;
  alt: string;
  liveUrl?: string;
  codeUrl?: string;
}

export const projects: Project[] = [
  {
    name: "Sports Management System",
    description: "One place to run a sports season: register players, plan the schedule and keep track of every event.",
    tech: ["Angular", "NestJS", "Prisma", "MySQL"],
    picture: "trophy",
    alt: "A trophy",
    codeUrl: "https://github.com/MohsinFarooq/asc-sports-manager",
  },
  {
    name: "Weatherly360",
    description: "A lightweight weather app with real-time conditions and forecasts. It installs like an app and keeps working offline.",
    tech: ["JavaScript", "OpenWeather API", "PWA", "Cypress"],
    picture: "weather",
    alt: "A sun behind a rain cloud",
    liveUrl: "https://weatherly360.vercel.app/",
    codeUrl: "https://github.com/MohsinFarooq/Weather-App",
  },
  {
    name: "WebQR Generator",
    description: "Paste a link or any text and get a QR code instantly. It runs entirely in the browser, so nothing is sent to a server.",
    tech: ["JavaScript", "qrcode.js", "HTML5"],
    picture: "qrTile",
    alt: "A QR code tile being scanned",
    liveUrl: "https://webqrgenerator.netlify.app/",
    codeUrl: "https://github.com/MohsinFarooq/webqr-generator",
  },
];
