import * as T from "three";
import type { PictureKit } from "../picture";
import { rounded } from "../shapes";

export const tilt: [number, number] = [0.12, -0.48];

const at = (i: number) => (i - 6) * 0.2;
const square = (w: number, r: number) => rounded(w, w, r);
const corners = [[0, 0], [8, 0], [0, 8]];

export function build({ spin, node, part, plate, merge, animate }: PictureKit) {
  const tile = node(spin);
  part(tile, plate(square(3.1, 0.34), 0.34, 0.08), "paper", { p: [0, 0, -0.34] });

  const cells: T.BufferGeometry[] = [];
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 13; x++) {
      if (corners.some(([a, b]) => x >= a - 1 && x <= a + 5 && y >= b - 1 && y <= b + 5)) continue;
      const chance = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      if (chance - Math.floor(chance) < 0.6) cells.push(plate(square(0.175, 0.04), 0.1, 0.02).translate(at(x), -at(y), 0));
    }
  part(tile, merge(cells), "dark");

  for (const [x, y] of corners) {
    const ring = square(0.98, 0.2);
    ring.holes.push(new T.Path(square(0.6, 0.1).getPoints(10).reverse()));
    const p: [number, number, number] = [at(x + 2), -at(y + 2), 0];
    part(tile, plate(ring, 0.15, 0.035), "dark", { p });
    part(tile, plate(square(0.34, 0.09), 0.17, 0.035), "warm", { p });
  }

  const beam = node(tile, 0, 0, 0.4);
  part(beam, new T.CapsuleGeometry(0.05, 3.3, 8, 18), "main", { r: [0, 0, Math.PI / 2] });
  animate((t, calm) => {
    beam.position.y = calm ? 0.35 : Math.sin(t * 1.1) * 1.35;
    tile.position.y = calm ? 0 : Math.sin(t * 1.3 + 1) * 0.05;
  });
}
