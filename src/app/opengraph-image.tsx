import { renderOg } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = "Mohsin Farooq, Software Developer";

export default function Image() {
  return renderOg("Mohsin Farooq", "Software Developer with 4+ years of experience building seamless, responsive interfaces.", true);
}
