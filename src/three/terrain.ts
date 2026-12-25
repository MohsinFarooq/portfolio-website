import * as T from "three";
import { mountScene, type SceneHandle } from "./engine";
import { palette } from "./palette";

/** Each peak: where it is, how high and how wide. */
const PEAKS = [
  [-4.6, -1.2, 1.7, 2.1],
  [-1.4, -2.6, 2.7, 1.7],
  [1.7, -1.5, 3.7, 1.75],
  [4.9, -2.4, 2.4, 2],
  [3.3, 1.5, 1.2, 1.5],
  [-2.7, 1.5, 1.1, 1.7],
  [7.2, 0.2, 1.5, 1.8],
  [-7.4, -1.9, 1.9, 1.9],
];
const TRAIL = [[-6.4, 2.9], [-4.6, 2.2], [-2.6, 1.5], [-1.2, 0.7], [0.2, 0.1], [1, -0.7], [1.7, -1.45]];
const STEPS = 160;
const RINGS = 240;

function height(x: number, z: number) {
  let h = 0;
  for (const [px, pz, tall, wide] of PEAKS) {
    const d = Math.hypot(x - px, z - pz) / wide;
    const ridges = Math.cos(Math.atan2(z - pz, x - px) * 5 + px) - 1;
    h += tall * Math.exp(-d * d * 1.1) * (1 + 0.14 * Math.min(1, d) * ridges);
  }
  return h + 0.13 * Math.sin(x * 1.7 + z) * Math.cos(z * 1.9 - x * 0.6);
}

/** Lines of equal height, like a walking map, coloured by how high they are. */
function contours() {
  const NX = 170;
  const NZ = 90;
  const X = 10.5;
  const Z = 5;
  const grid = Array.from({ length: NZ + 1 }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => height(-X + (2 * X * i) / NX, -Z + (2 * Z * j) / NZ)));
  const low = new T.Color(palette.low);
  const high = new T.Color(palette.main);
  const levels = Array.from({ length: 26 }, (_, i) => {
    const y = 0.1 + i * 0.145;
    return { y, colour: y > 3.05 ? new T.Color(palette.warm) : low.clone().lerp(high, Math.min(1, i / 15)) };
  });
  const points: number[] = [];
  const colours: number[] = [];
  /** Where the line at height y crosses the side of a square between two corners. */
  const cross = (y: number, i1: number, j1: number, i2: number, j2: number) => {
    const a = grid[j1][i1];
    const b = grid[j2][i2];
    if (a < y === b < y) return;
    const s = (y - a) / (b - a);
    points.push(-X + (2 * X * (i1 + (i2 - i1) * s)) / NX, y, -Z + (2 * Z * (j1 + (j2 - j1) * s)) / NZ);
  };
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const lowest = Math.min(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]);
      const highest = Math.max(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]);
      // Most squares are crossed by one line or none, so only look at those.
      for (let l = Math.max(0, Math.floor((lowest - 0.1) / 0.145)); l < levels.length && levels[l].y <= highest; l++) {
        const { y, colour } = levels[l];
        cross(y, i, j, i + 1, j);
        cross(y, i + 1, j, i + 1, j + 1);
        cross(y, i + 1, j + 1, i, j + 1);
        cross(y, i, j + 1, i, j);
        while (colours.length < points.length) colours.push(colour.r, colour.g, colour.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  return new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true }));
}

export interface TrailOptions {
  /** How far along the trail each stop is, 0 to 1. */
  stops: number[];
  start: number;
  onPick(i: number): void;
  /** Follows the marker. */
  label: HTMLElement;
}

function makeTrail(group: T.Group, stops: number[]) {
  const rough = new T.CatmullRomCurve3(TRAIL.map(([x, z]) => new T.Vector3(x, height(x, z) + 0.06, z)));
  const path = rough.getPoints(STEPS).map((p) => p.setY(Math.max(p.y, height(p.x, p.z) + 0.06)));
  const curve = new T.CatmullRomCurve3(path);
  const flat = (color: string, opacity = 1) => new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 });
  const done = new T.Mesh(new T.TubeGeometry(curve, RINGS, 0.045, 8), flat(palette.warm));
  const walker = new T.Mesh(new T.SphereGeometry(0.17, 24, 24), flat(palette.warm));
  const halo = new T.Mesh(new T.SphereGeometry(0.17, 24, 24), flat(palette.warm, 0.25));
  walker.add(halo);
  group.add(new T.Mesh(new T.TubeGeometry(curve, RINGS, 0.022, 8), flat(palette.mid)), done, walker);
  const marks = stops.map((q) => {
    const mark = new T.Mesh(new T.SphereGeometry(0.105, 20, 20), flat(palette.paper));
    mark.position.copy(path[Math.round(q * STEPS)]);
    group.add(mark);
    return mark;
  });
  return {
    marks,
    walker,
    place(at: number, pulse: number) {
      const q = at * STEPS;
      const i = Math.min(STEPS - 1, Math.floor(q));
      walker.position.lerpVectors(path[i], path[i + 1], q - i);
      done.geometry.setDrawRange(0, Math.floor(at * RINGS) * 48);
      halo.scale.setScalar(pulse);
    },
  };
}

/** Contour mountains; with options, also a trail with stops and a moving marker. */
export function mountTerrain(canvas: HTMLCanvasElement, options?: TrailOptions): SceneHandle | null {
  return mountScene(canvas, 32, ({ scene, camera, pointer, listen }) => {
    const group = new T.Group();
    group.add(contours());
    scene.add(group);
    const trail = options && makeTrail(group, options.stops);
    let goal = options ? options.stops[options.start] : 0;
    let at = goal;
    const spot = new T.Vector3();
    const onScreen = (o: T.Object3D) => {
      o.getWorldPosition(spot).project(camera);
      return { x: (spot.x * 0.5 + 0.5) * canvas.clientWidth, y: (0.5 - spot.y * 0.5) * canvas.clientHeight };
    };

    if (options && trail) {
      const near = (e: MouseEvent) => {
        const b = canvas.getBoundingClientRect();
        let best = -1;
        let closest = 44;
        trail.marks.forEach((mark, i) => {
          const p = onScreen(mark);
          const d = Math.hypot(p.x - (e.clientX - b.left), p.y - (e.clientY - b.top));
          if (d < closest) [closest, best] = [d, i];
        });
        return best;
      };
      listen(canvas, "pointermove", (e) => (canvas.style.cursor = near(e) < 0 ? "" : "pointer"));
      listen(canvas, "click", (e) => {
        const i = near(e);
        if (i < 0) return;
        goal = options.stops[i];
        options.onPick(i);
      });
    }

    return {
      resize(aspect) {
        // Two views only, one per still. The widths where they change are the `smallStill` of each scene.
        const narrow = aspect < 1.5;
        const x = !trail ? 0 : narrow ? -2 : -0.6;
        camera.position.set(x, trail && narrow ? 7 : 5.2, narrow ? 18.125 : 12.5);
        camera.lookAt(x, 1.1, 0);
      },
      tick(t, dt, calm) {
        const k = calm ? 1 : 1 - Math.exp(-3 * dt);
        const swing = calm ? 0 : pointer.x * 0.12 + Math.sin(t * 0.12) * 0.05;
        group.rotation.y += (swing - group.rotation.y) * k;
        group.rotation.x += ((calm ? 0 : -pointer.y * 0.04) - group.rotation.x) * k;
        if (!trail) return;
        const most = 0.9 * dt;
        at = calm ? goal : at + Math.max(-most, Math.min(most, (goal - at) * 3 * dt));
        trail.place(at, calm ? 1.6 : 1.7 + Math.sin(t * 3) * 0.35);
      },
      after() {
        if (!options || !trail) return;
        const { x, y } = onScreen(trail.walker);
        options.label.style.left = `${Math.max(84, Math.min(canvas.clientWidth - 84, x))}px`;
        options.label.style.top = `${y}px`;
      },
      select: options && ((i) => void (goal = options.stops[i])),
    };
  });
}
