import * as T from "three";
import { palette } from "../palette";
import type { PictureKit } from "../picture";

export const tilt: [number, number] = [0.1, -0.2];

const W = 512;
const H = 256;

const smooth = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The 12 five-sided and 20 six-sided panels of a football, each as a direction. */
function panels() {
  const solid = new T.IcosahedronGeometry(1, 0).attributes.position;
  const corner = (i: number) => new T.Vector3().fromBufferAttribute(solid, i);
  const fives: T.Vector3[] = [];
  const all: { n: T.Vector3; reach: number; five: boolean }[] = [];
  for (let i = 0; i < solid.count; i++) {
    const v = corner(i).normalize();
    if (!fives.some((f) => f.distanceTo(v) < 0.01)) fives.push(v);
  }
  for (let i = 0; i < solid.count; i += 3) all.push({ n: corner(i).add(corner(i + 1)).add(corner(i + 2)).normalize(), reach: 2.26728, five: false });
  return [...all, ...fives.map((n) => ({ n, reach: 2.32744, five: true }))];
}

/** Colour and stitching, worked out pixel by pixel from the nearest two panels. */
function skin() {
  const faces = panels();
  const five = rgb(palette.mid);
  const six = rgb(palette.paper);
  const colour = new ImageData(W, H);
  const bump = new ImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x / W) * Math.PI * 2;
      const v = (y / H) * Math.PI;
      const dx = -Math.cos(u) * Math.sin(v);
      const dy = Math.cos(v);
      const dz = Math.sin(u) * Math.sin(v);
      let best = -9;
      let next = -9;
      let isFive = false;
      for (const f of faces) {
        const k = (dx * f.n.x + dy * f.n.y + dz * f.n.z) / f.reach;
        if (k > best) {
          next = best;
          best = k;
          isFive = f.five;
        } else if (k > next) next = k;
      }
      const edge = (best - next) * 2.3;
      const shade = 0.42 + 0.58 * smooth(0.004, 0.022, edge);
      const i = (y * W + x) * 4;
      for (let j = 0; j < 3; j++) {
        colour.data[i + j] = (isFive ? five : six)[j] * shade;
        bump.data[i + j] = 255 * smooth(0, 0.09, edge);
      }
      colour.data[i + 3] = bump.data[i + 3] = 255;
    }
  return [colour, bump].map((image) => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    canvas.getContext("2d")!.putImageData(image, 0, 0);
    const t = new T.CanvasTexture(canvas);
    t.anisotropy = 8;
    return t;
  });
}

export function build({ spin, node, part, animate }: PictureKit) {
  const bounce = node(spin);
  const roll = node(bounce);
  const [map, bumpMap] = skin();
  map.encoding = T.sRGBEncoding;
  part(roll, new T.SphereGeometry(1.72, 72, 48), "paper", {}, { color: "#ffffff", map, bumpMap, bumpScale: 0.05 });
  roll.rotation.set(0.5, 0.35, 0.2);
  animate((t, calm) => {
    roll.rotation.y = 0.35 + (calm ? 0 : t * 0.35);
    bounce.position.y = calm ? 0 : Math.abs(Math.sin(t * 1.7)) * 0.22 - 0.1;
  });
}
