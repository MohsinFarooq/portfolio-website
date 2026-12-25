"use client";

import { usePathname } from "next/navigation";
import { profile } from "@/content/profile";
import Socials from "./socials";

export default function Footer({ year }: { year: number }) {
  // Contact already lists the profile links.
  const showLinks = usePathname() !== "/contact";
  return (
    <footer className="gutter mt-2 flex flex-wrap items-center justify-between gap-[18px] border-t border-line pb-[max(24px,env(safe-area-inset-bottom))] pt-6 text-base text-quiet">
      <span>
        © {year} {profile.name}
      </span>
      {showLinks && (
        <div className="flex flex-wrap gap-2.5 nav:hidden">
          <Socials labels />
        </div>
      )}
    </footer>
  );
}
