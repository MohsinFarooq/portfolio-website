import * as T from "three";
import type { PictureKit } from "../picture";

export const tilt: [number, number] = [0.08, -0.3];

const puffs = [
  [-0.98, -0.2, 0, 0.62],
  [-0.28, 0.2, 0, 0.88],
  [0.58, 0.02, 0.05, 0.72],
  [1.1, -0.28, 0, 0.52],
  [0.08, -0.32, 0.22, 0.6],
];
const resting = [0.3, 0.6, 0.4, 0.7];

export function build({ spin, node, part, lathe, ball, animate }: PictureKit) {
  const sun = node(spin, 0.95, 0.95, -0.75);
  const rays = node(sun);
  const cloud = node(spin, -0.05, 0.1);
  part(sun, ball(0.7), "warm");
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    part(rays, new T.CapsuleGeometry(0.065, 0.2, 8, 16), "warm", { p: [Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0], r: [0, 0, a - Math.PI / 2] });
  }
  for (const [x, y, z, r] of puffs) part(cloud, ball(r), "paper", { p: [x, y, z] });
  const drops = [-0.95, -0.35, 0.3, 0.9].map((x) => {
    const drop = node(spin, x, -1.2, 0.1);
    part(drop, lathe([[0, -0.2], [0.09, -0.185], [0.15, -0.11], [0.155, -0.03], [0.1, 0.1], [0.04, 0.22], [0, 0.3]], true), "main");
    return drop;
  });
  animate((t, calm) => {
    rays.rotation.z = calm ? 0 : t * 0.25;
    cloud.position.y = 0.1 + (calm ? 0 : Math.sin(t * 1.2) * 0.05);
    drops.forEach((drop, i) => {
      const fallen = calm ? resting[i] : (t * 0.55 + i * 0.37) % 1;
      drop.position.y = -0.85 - fallen * 1.05;
      drop.scale.setScalar(Math.max(0.001, Math.min(1, fallen * 6, (1 - fallen) * 5)));
    });
  });
}
