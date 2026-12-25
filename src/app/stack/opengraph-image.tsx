import { renderOg } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = "Tech stack of Mohsin Farooq";

export default function Image() {
  return renderOg("What I build with", "The stack of Mohsin Farooq, Software Developer");
}
