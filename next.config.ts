import { randomUUID } from "node:crypto";
import withSerwistInit from "@serwist/next";
import type { NextConfig } from "next";

const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? randomUUID();

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
  // Reloading when the connection returns would wipe a half-written message.
  reloadOnOnline: false,
  // Every page is saved on the first visit, so all of them open offline.
  additionalPrecacheEntries: ["/", "/project", "/stack", "/experience", "/contact", "/~offline"].map((url) => ({ url, revision })),
});

const nextConfig: NextConfig = {};

export default withSerwist(nextConfig);
