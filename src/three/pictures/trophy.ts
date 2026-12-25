import * as T from "three";
import type { PictureKit } from "../picture";

export const tilt: [number, number] = [0.16, -0.32];

export function build({ spin, node, part, lathe, plate, animate }: PictureKit) {
  const cup = node(spin, 0, 0.08);
  part(cup, lathe([[0, -1.72], [0.8, -1.72], [0.86, -1.66], [0.86, -1.3], [0.8, -1.24], [0, -1.24]]), "mid");
  part(cup, lathe([[0, -1.24], [0.55, -1.24], [0.5, -1.14], [0.2, -0.98], [0.15, -0.76], [0.22, -0.6], [0.34, -0.5], [0, -0.48]]), "warm");
  for (const side of [1, -1])
    part(cup, new T.TorusGeometry(0.46, 0.1, 20, 48, 3.7), "warm", { p: [side * 1.12, 0.72, 0], r: [0, 0, side > 0 ? -1.85 : Math.PI - 1.85] });
  part(
    cup,
    lathe([[0, -0.56], [0.3, -0.54], [0.68, -0.24], [0.94, 0.25], [1.06, 0.85], [1.12, 1.42], [1.17, 1.5], [1.1, 1.55], [1.02, 1.48], [0.95, 0.85], [0.8, 0.3], [0.5, -0.1], [0, -0.28]], true),
    "warm",
  );
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.21 : 0.44;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    star[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  star.closePath();
  part(cup, plate(star, 0.2, 0.05), "paper", { p: [0, 0.68, 0.93], r: [-0.13, 0, 0] });
  animate((t, calm) => void (cup.position.y = 0.08 + (calm ? 0 : Math.sin(t * 1.3) * 0.06)));
}
