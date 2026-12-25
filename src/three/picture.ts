import * as T from "three";
import { mergeBufferGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { getStudio, mountScene, type SceneHandle } from "./engine";
import { palette } from "./palette";

type Colour = "main" | "warm" | "paper" | "mid" | "dark";
type Triple = [number, number, number];
type Motion = (t: number, calm: boolean) => void;

const triple = (v: Triple | undefined, d: number): Triple => v ?? [d, d, d];

function makeKit(spin: T.Group) {
  const motions: Motion[] = [];
  return {
    /** The group everything goes in. It spins when the picture is clicked. */
    spin,
    motions,
    /** Adds a small movement that runs every frame. */
    animate: (m: Motion) => void motions.push(m),
    node(parent: T.Object3D, x = 0, y = 0, z = 0) {
      const g = new T.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    },
    part(parent: T.Object3D, geometry: T.BufferGeometry, colour: Colour, pose: { p?: Triple; r?: Triple } = {}, look: T.MeshPhysicalMaterialParameters = {}) {
      const turn = new T.Quaternion().setFromEuler(new T.Euler(...triple(pose.r, 0)));
      geometry.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...triple(pose.p, 0)), turn, new T.Vector3(1, 1, 1)));
      const mesh = new T.Mesh(
        geometry,
        new T.MeshPhysicalMaterial({
          color: palette[colour],
          roughness: 0.46,
          clearcoat: 0.5,
          clearcoatRoughness: 0.38,
          envMap: getStudio(),
          envMapIntensity: 0.42,
          ...look,
        }),
      );
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    },
    /** A shape turned on a lathe from its outline. */
    lathe(outline: [number, number][], smooth = false) {
      const points = outline.map(([x, y]) => new T.Vector2(x, y));
      return new T.LatheGeometry(smooth ? new T.SplineCurve(points).getPoints(64) : points, 64);
    },
    ball: (r: number) => new T.SphereGeometry(r, 48, 32),
    /** A flat shape with thickness and soft edges. */
    plate(shape: T.Shape, depth: number, bevel: number) {
      const g = new T.ExtrudeGeometry(shape, {
        depth: depth - 2 * bevel,
        bevelEnabled: true,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelOffset: -bevel,
        bevelSegments: 5,
        curveSegments: 14,
      });
      return g.translate(0, 0, bevel);
    },
    tube: (points: T.Vector3[], radius: number) => new T.TubeGeometry(new T.CatmullRomCurve3(points), 90, radius, 10),
    merge: (parts: T.BufferGeometry[]) => mergeBufferGeometries(parts),
  };
}

export type PictureKit = ReturnType<typeof makeKit>;

export interface PictureModule {
  /** The angle it rests at. */
  tilt: [number, number];
  build(kit: PictureKit): void;
}

/** A small object that turns towards the pointer and spins when clicked. */
export function mountPicture(canvas: HTMLCanvasElement, { tilt, build }: PictureModule): SceneHandle | null {
  return mountScene(canvas, 26, ({ scene, camera, pointer, listen }) => {
    const root = new T.Group();
    const spin = new T.Group();
    root.add(spin);
    root.rotation.set(tilt[0], tilt[1], 0);
    scene.add(root, new T.HemisphereLight("#ffffff", palette.ground, 0.5));

    const sun = new T.DirectionalLight("#ffffff", 0.8);
    sun.position.set(-3.5, 5, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 18 });
    sun.shadow.normalBias = 0.04;
    scene.add(sun);

    const kit = makeKit(spin);
    build(kit);

    let turn = 0;
    let goal = 0;
    let turnSpeed = 0;
    let pop = 0;
    let popSpeed = 0;
    let over = false;
    let still = false;
    let down: { x: number; y: number } | null = null;
    canvas.style.cursor = "pointer";
    listen(canvas, "pointerenter", () => (over = true));
    listen(canvas, "pointerleave", () => (over = false));
    listen(canvas, "pointerdown", (e) => (down = { x: e.clientX, y: e.clientY }));
    listen(canvas, "pointercancel", () => (down = null));
    listen(canvas, "pointerup", (e) => {
      if (down && !still && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) {
        goal += Math.PI * 2;
        popSpeed += 3.2;
      }
      down = null;
    });

    return {
      resize(aspect) {
        camera.position.z = Math.max(4.75, 4.9 / aspect) / 2 / Math.tan((13 * Math.PI) / 180);
      },
      tick(t, dt, calm) {
        still = calm;
        kit.motions.forEach((move) => move(t, calm));
        if (calm) {
          root.rotation.set(tilt[0], tilt[1], 0);
          spin.rotation.y = turn = goal;
          spin.scale.setScalar(1);
          return;
        }
        const k = 1 - Math.exp(-7 * dt);
        const x = Math.max(-1, Math.min(1, pointer.x));
        const y = Math.max(-1, Math.min(1, pointer.y));
        root.rotation.y += (tilt[1] + x * 0.42 - root.rotation.y) * k;
        root.rotation.x += (tilt[0] - y * 0.26 - root.rotation.x) * k;
        turnSpeed += ((goal - turn) * 26 - turnSpeed * 7) * dt;
        spin.rotation.y = turn += turnSpeed * dt;
        popSpeed += (((over ? 0.06 : 0) - pop) * 120 - popSpeed * 11) * dt;
        spin.scale.setScalar(1 + (pop += popSpeed * dt));
      },
    };
  });
}
