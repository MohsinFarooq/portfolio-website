import * as T from "three";
import type { PictureKit } from "../picture";
import { rounded } from "../shapes";

export const tilt: [number, number] = [0.05, -0.25];

const ROWS = 200;
const along = (q: number) => new T.Vector3(-1.55 + 2.15 * q, -1.38 + Math.sin(q * 18.8) * 0.2 * (1 - q * 0.45), 0);

export function build({ spin, node, part, lathe, plate, animate }: PictureKit) {
  const root = node(spin);
  const path = new T.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => along(i / 79)));
  const ink = part(root, new T.TubeGeometry(path, ROWS, 0.075, 12), "main");
  const pen = node(root);
  pen.rotation.z = -0.62;
  part(pen, lathe([[0, 0], [0.05, 0.04], [0.2, 0.5], [0.22, 0.56], [0, 0.56]]), "paper");
  part(pen, lathe([[0, 0.54], [0.25, 0.54], [0.3, 0.6], [0.35, 0.98], [0.34, 1.04], [0, 1.04]]), "mid");
  part(pen, lathe([[0, 1.02], [0.37, 1.02], [0.4, 1.07], [0.4, 2.72], [0.37, 2.86], [0.26, 2.97], [0.1, 3.01], [0, 3.01]]), "warm");
  part(pen, lathe([[0, 2.2], [0.415, 2.2], [0.43, 2.23], [0.43, 2.33], [0.415, 2.36], [0, 2.36]]), "paper");
  part(pen, plate(rounded(0.15, 1.05, 0.07), 0.09, 0.03), "paper", { p: [0, 1.86, 0.43] });

  const perRow = ink.geometry.index!.count / ROWS;
  animate((t, calm) => {
    const time = t % 5.5;
    const c = calm ? 1 : Math.min(1, time / 3.6);
    const q = Math.max(0.02, c * c * (3 - 2 * c));
    ink.geometry.setDrawRange(0, Math.floor(ROWS * q) * perRow);
    const { x, y } = along(q);
    pen.position.set(x + 0.02, y + 0.06 + (calm ? 0 : Math.max(0, time - 5) * 0.4), 0.08);
  });
}
