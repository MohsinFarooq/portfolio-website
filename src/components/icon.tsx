import { FaEnvelope, FaLinkedinIn } from "react-icons/fa6";
import { SiGithub, SiLeetcode } from "react-icons/si";
import type { IconName } from "@/content/types";

const icons = { linkedin: FaLinkedinIn, github: SiGithub, leetcode: SiLeetcode, email: FaEnvelope };

export default function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  const Glyph = icons[name];
  return <Glyph size={size} aria-hidden focusable="false" className="flex-none" />;
}
