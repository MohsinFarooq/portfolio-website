import * as T from "three";
import type { PictureKit } from "../picture";
import { rounded } from "../shapes";

export const tilt: [number, number] = [0.05, -0.3];

const PAGE = 1.58;
const H = 2.2;
/** How high the page curves, by distance from the spine. */
const curve = (x: number) => 0.13 + 0.2 * Math.sin(Math.min(1, x / 0.55) * (Math.PI / 2)) - 0.1 * Math.max(0, x - 0.4);

function pages(side: number) {
  const edge = new T.Shape();
  edge.moveTo(0, 0);
  edge.lineTo(PAGE, 0);
  for (let i = 24; i >= 0; i--) edge.lineTo((PAGE * i) / 24, curve((PAGE * i) / 24));
  const g = new T.ExtrudeGeometry(edge, { depth: H, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  g.translate(0, 0, -H / 2);
  g.rotateX(Math.PI / 2);
  if (side < 0) g.rotateZ(Math.PI);
  return g;
}

function turningPage() {
  const g = new T.PlaneGeometry(1.52, H - 0.06, 20, 1).translate(0.76, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, curve(p.getX(i)) - 0.08);
  g.computeVertexNormals();
  return g;
}

export function build({ spin, node, part, plate, tube, animate }: PictureKit) {
  const book = node(spin);
  book.rotation.x = -0.72;
  for (const side of [1, -1]) {
    part(book, plate(rounded(1.76, 2.5, 0.14), 0.12, 0.05), "warm", { p: [side * 0.87, 0, -0.13] });
    part(book, pages(side), "paper");
    for (let line = 0; line < 5; line++) {
      const lastLine = line === 4;
      const end = lastLine ? 0.95 : 1.36;
      const points = Array.from({ length: 14 }, (_, i) => {
        const along = 0.26 + ((end - 0.26) * i) / 13;
        const x = side > 0 ? along : lastLine ? along - 1.62 : -along;
        return new T.Vector3(x, 0.72 - line * 0.34, curve(Math.abs(x)) + 0.02);
      });
      part(book, tube(points, 0.034), line ? "mid" : "main");
    }
  }
  part(book, plate(rounded(0.2, 0.75, 0.05), 0.06, 0.02), "main", { p: [0.55, -1.5, -0.02] });
  const leaf = node(book, 0, 0, 0.1);
  part(leaf, turningPage(), "paper", {}, { side: T.DoubleSide });
  animate((t, calm) => {
    const q = calm ? 0 : Math.max(0, (t % 5) - 3.2) / 1.8;
    leaf.visible = q > 0;
    leaf.rotation.y = -q * q * (3 - 2 * q) * 3;
    spin.position.y = calm ? 0 : Math.sin(t * 1.3) * 0.05;
  });
}
