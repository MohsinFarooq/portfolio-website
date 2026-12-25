import { renderOg } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = "Contact Mohsin Farooq";

export default function Image() {
  return renderOg("Let’s talk", "Get in touch with Mohsin Farooq, Software Developer");
}
