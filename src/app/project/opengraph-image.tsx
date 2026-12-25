import { renderOg } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = "Projects by Mohsin Farooq";

export default function Image() {
  return renderOg("Things I’ve built", "Projects by Mohsin Farooq, Software Developer");
}
