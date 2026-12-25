import * as T from "three";
import type { PictureKit } from "../picture";
import { rounded } from "../shapes";

export const tilt: [number, number] = [0.12, -0.38];

function flap() {
  const s = new T.Shape();
  s.moveTo(-1.46, 1.06);
  s.lineTo(1.46, 1.06);
  s.quadraticCurveTo(1.6, 1.06, 1.5, 0.92);
  s.lineTo(0.18, -0.2);
  s.quadraticCurveTo(0, -0.36, -0.18, -0.2);
  s.lineTo(-1.5, 0.92);
  s.quadraticCurveTo(-1.6, 1.06, -1.46, 1.06);
  return s;
}

export function build({ spin, node, part, plate, tube, animate }: PictureKit) {
  const mail = node(spin, 0, -0.1);
  part(mail, plate(rounded(3.3, 2.24, 0.24), 0.36, 0.1), "paper", { p: [0, 0, -0.2] });
  for (const side of [1, -1])
    part(mail, tube([[1.42, -0.9], [0.8, -0.38], [0.32, 0.02]].map(([x, y]) => new T.Vector3(side * x, y, 0.17)), 0.03), "mid");
  part(mail, plate(flap(), 0.13, 0.05), "main", { p: [0, 0.02, 0.15] });
  const dot = node(mail, 1.52, 1.08, 0.24);
  part(dot, new T.SphereGeometry(0.4, 40, 28), "warm");
  animate((t, calm) => {
    mail.position.y = -0.1 + (calm ? 0 : Math.sin(t * 1.3) * 0.07);
    dot.scale.setScalar(calm ? 1 : 1 + 0.14 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 6));
  });
}
