import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const read = (path: string) => readFile(join(process.cwd(), path));

/** The picture shown when a link to the site is shared. */
export async function renderOg(heading: string, sentence: string, withPhoto = false) {
  const [font, photo] = await Promise.all([
    read("node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff"),
    withPhoto ? read(`public${profile.photo}`) : null,
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 80, background: "#0A1113", color: "#EDF2F0", fontFamily: "Instrument Sans" }}>
        <div style={{ display: "flex", flexDirection: "column", width: photo ? 640 : 960 }}>
          <svg width="92" height="92" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="15" fill="#8FE0D0" />
            <path d="M10 49 22 17 32 37 42 17 54 49" fill="none" stroke="#0A1113" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 88, lineHeight: 1.05, letterSpacing: "-0.035em", marginTop: 56 }}>{heading}</div>
          <div style={{ fontSize: 36, lineHeight: 1.4, marginTop: 28, color: "#A5B8B8" }}>{sentence}</div>
        </div>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page
          <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} width={338} height={450} style={{ borderRadius: 32, objectFit: "cover" }} />
        )}
      </div>
    ),
    { ...size, fonts: [{ name: "Instrument Sans", data: font, weight: 600 }] },
  );
}
