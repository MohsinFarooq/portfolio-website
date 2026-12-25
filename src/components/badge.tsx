"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import SceneCanvas, { type LoadScene } from "./scene-canvas";

async function loadPhoto() {
  const photo = new Image();
  photo.src = profile.photo;
  try {
    await photo.decode();
    return photo;
  } catch {
    return null; // The badge still works without its photo.
  }
}

/** The lanyard badge. Its layer is taller than the opening section, so it can stretch, and lets clicks through. */
export default function Badge() {
  const handle = useRef<HTMLButtonElement>(null);
  const load: LoadScene = async (canvas) => {
    const [{ mountBadge }, photo] = await Promise.all([import("@/three/badge"), loadPhoto(), document.fonts.ready]);
    if (!handle.current) return null;
    return mountBadge(canvas, { name: profile.name, title: profile.jobTitle, back: profile.badgeBack, photo, handle: handle.current });
  };
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[4] h-[1100px] overflow-hidden">
      <SceneCanvas
        name="badge"
        label={`Lanyard badge with ${profile.name}’s photo, name and title`}
        load={load}
        smallStill={1060}
        eager
        stillClass="left-1/2 top-0 h-auto w-[400px] -translate-x-1/2 sm:w-[462.5px] sideways:left-[77.5%] sideways:w-[350px] nav:left-[calc(50%+min(27.5%,433px))] nav:w-[400px]"
      />
      <button ref={handle} type="button" aria-label="Turn the badge over" className="pointer-events-auto absolute left-0 top-0 touch-none select-none rounded-[18px]" />
    </div>
  );
}
