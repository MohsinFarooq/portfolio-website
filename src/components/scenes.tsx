"use client";

import type { PictureName } from "@/content/types";
import type { AvatarLook } from "@/three/avatar";
import type { PictureModule } from "@/three/picture";
import SceneCanvas from "./scene-canvas";

/** Each picture is its own download, fetched only by the page that shows it. */
const pictures: Record<PictureName, () => Promise<PictureModule>> = {
  trophy: () => import("@/three/pictures/trophy"),
  weather: () => import("@/three/pictures/weather"),
  qrTile: () => import("@/three/pictures/qr-tile"),
  football: () => import("@/three/pictures/football"),
  book: () => import("@/three/pictures/book"),
  pen: () => import("@/three/pictures/pen"),
  mail: () => import("@/three/pictures/mail"),
};

export function Picture({ name, label }: { name: PictureName; label: string }) {
  return (
    <SceneCanvas
      name={name}
      label={label}
      load={async (canvas) => {
        const [{ mountPicture }, picture] = await Promise.all([import("@/three/picture"), pictures[name]()]);
        return mountPicture(canvas, picture);
      }}
    />
  );
}

export function Avatar({ person, look }: { person: string; look: AvatarLook }) {
  return (
    <SceneCanvas
      name={`avatar-${person.split(" ")[0].toLowerCase()}`}
      label={`Illustrated avatar for ${person}`}
      load={async (canvas) => (await import("@/three/avatar")).mountAvatar(canvas, look)}
    />
  );
}

export function Mountains() {
  return (
    <SceneCanvas
      name="mountains"
      label="Contour-line mountains"
      load={async (canvas) => (await import("@/three/terrain")).mountTerrain(canvas)}
      smallStill
      eager
      stillClass="left-1/2 top-0 h-full w-auto -translate-x-1/2"
    />
  );
}
