import { renderOg } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = "Experience of Mohsin Farooq";

export default function Image() {
  return renderOg("My journey so far", "The experience of Mohsin Farooq, Software Developer");
}
