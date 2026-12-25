import * as T from "three";
import { mountScene, type SceneHandle } from "./engine";
import { addLights } from "./shapes";

export interface AvatarLook {
  style: "swept" | "crop";
  hair: string;
  top: string;
  /** Moves the breathing out of step with the others. */
  phase?: number;
}

type Triple = [number, number, number];

const paint = (color: string, roughness = 0.6) => new T.MeshStandardMaterial({ color, roughness });
const ball = (r: number, a = 0, b = Math.PI * 2, c = 0, d = Math.PI) => new T.SphereGeometry(r, 48, 36, a, b, c, d);

function add(to: T.Object3D, shape: T.BufferGeometry, look: T.Material, p: Triple = [0, 0, 0], s: Triple = [1, 1, 1], r: Triple = [0, 0, 0]) {
  const mesh = new T.Mesh(shape, look);
  mesh.position.set(...p);
  mesh.scale.set(...s);
  mesh.rotation.set(...r);
  to.add(mesh);
}

/** An illustrated head and shoulders that turns towards the pointer. */
export function mountAvatar(canvas: HTMLCanvasElement, look: AvatarLook): SceneHandle | null {
  return mountScene(canvas, 24, ({ scene, camera, pointer }) => {
    addLights(scene);
    const skin = paint("#F0C29C");
    const hair = paint(look.hair);
    const dark = paint("#172024", 0.35);
    const top = paint(look.top);
    const body = new T.Group();
    const head = new T.Group();
    scene.add(body, head);

    add(body, ball(1), top, [0, -2.05, 0], [1.5, 1.05, 0.95]);
    add(body, new T.CylinderGeometry(0.3, 0.36, 0.7, 32), skin, [0, -1, 0]);
    add(body, new T.TorusGeometry(0.42, 0.1, 16, 40), top, [0, -1.12, 0], undefined, [Math.PI / 2, 0, 0]);
    add(head, ball(1), skin, undefined, [0.8, 0.95, 0.84]);
    for (const side of [-1, 1]) {
      add(head, ball(0.17), skin, [0.8 * side, -0.05, 0], [0.6, 1, 0.9]);
      add(head, ball(0.075), dark, [0.28 * side, 0.05, 0.79], [1, 1.25, 0.6]);
      add(head, new T.CapsuleGeometry(0.032, 0.2, 6, 12), hair, [0.29 * side, 0.27, 0.8], undefined, [0.2, 0, Math.PI / 2 - 0.08 * side]);
    }
    add(head, ball(0.12), skin, [0, -0.1, 0.84], [0.85, 1, 1]);
    add(head, new T.TorusGeometry(0.15, 0.025, 10, 24, Math.PI * 0.8), paint("#9C4F3D"), [0, -0.33, 0.78], [1, 0.75, 1], [0, 0, Math.PI * 1.1]);

    const cap = () => ball(1, 0, Math.PI * 2, 0, Math.PI / 2);
    if (look.style === "swept") {
      add(head, cap(), hair, [0, 0.12, -0.1], [0.87, 0.98, 0.88], [-0.32, 0, 0]);
      for (const [x, y, z, r] of [[-0.42, 0.78, 0.38, 0.33], [-0.05, 0.9, 0.44, 0.38], [0.35, 0.84, 0.38, 0.32]])
        add(head, ball(r), hair, [x, y, z], [1.25, 0.7, 1], [0, 0, -0.2]);
      for (const side of [-1, 1]) {
        add(head, new T.TorusGeometry(0.21, 0.028, 12, 40), dark, [0.29 * side, 0.05, 0.86]);
        add(head, new T.CylinderGeometry(0.022, 0.022, 0.75, 8), dark, [0.66 * side, 0.08, 0.5], undefined, [Math.PI / 2 - 0.05, 0, 0.42 * side]);
      }
      add(head, new T.CylinderGeometry(0.022, 0.022, 0.18, 8), dark, [0, 0.08, 0.89], undefined, [0, 0, Math.PI / 2]);
    } else {
      add(head, cap(), hair, [0, 0.1, -0.1], [0.88, 1.02, 0.9], [-0.3, 0, 0]);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4;
        const r = Math.sqrt(i / 26) * 0.72;
        add(head, ball(0.2), hair, [Math.cos(a) * r, 0.88 - r * r * 0.5, Math.sin(a) * r * 0.85 - 0.02]);
      }
      add(head, ball(1, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), paint(look.hair, 0.85), [0, 0.02, 0.01], [0.85, 1.02, 0.88], [0.3, 0, 0]);
      add(head, new T.CapsuleGeometry(0.05, 0.26, 6, 12), hair, [0, -0.235, 0.83], undefined, [0, 0, Math.PI / 2]);
    }

    let x = 0.2;
    let y = 0;
    camera.position.set(0, -0.35, 9);
    return {
      tick(t, dt, calm) {
        const k = calm ? 1 : 1 - Math.exp(-4.4 * dt);
        x += ((calm ? 0.2 : pointer.x * 0.42) - x) * k;
        y += ((calm ? 0 : -pointer.y * 0.16) - y) * k;
        head.rotation.set(y, x, 0);
        body.rotation.y = x * 0.35;
        head.position.y = calm ? 0 : Math.sin(t * 1.1 + (look.phase ?? 0)) * 0.02;
      },
    };
  });
}
