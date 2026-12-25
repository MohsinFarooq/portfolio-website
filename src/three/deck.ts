import * as T from "three";
import { mountScene, type SceneHandle } from "./engine";
import { bringToFront, sendToBack } from "./order";
import { palette } from "./palette";
import { drawn, face, rounded, setFont } from "./shapes";

export interface DeckCard {
  name: string;
  /** `paths` are the icon's outlines, drawn in a square of `size`. */
  items: { name: string; paths: string[]; size: number }[];
}

const W = 5;
const H = 3.7;
const HALF_VIEW = Math.tan((13 * Math.PI) / 180);
const colours = [palette.main, palette.warm, palette.paper, palette.mid];
const slot = (place: number) => new T.Vector3(0, place * 0.8, -place * 0.55);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function cardFace({ name, items }: DeckCard, colour: string) {
  return drawn(1500, 1110, (x, w, h) => {
    x.fillStyle = colour;
    x.fillRect(0, 0, w, h);
    x.fillStyle = palette.ink;
    setFont(x, 600, 100, true);
    x.fillText(name, 76, 150);
    setFont(x, 600, 58);
    const across = (w - 152) / 3;
    const row = Math.min(300, (h - 230) / Math.ceil(items.length / 3));
    items.forEach((item, i) => {
      const left = 76 + (i % 3) * across;
      const top = 250 + Math.floor(i / 3) * row;
      x.save();
      x.translate(left, top);
      x.scale(96 / item.size, 96 / item.size);
      item.paths.forEach((p) => x.fill(new Path2D(p)));
      x.restore();
      x.fillText(item.name, left, top + 164);
    });
  });
}

/** Physical cards, one per part of the stack. Click one, or pull the front one away. */
export function mountDeck(canvas: HTMLCanvasElement, options: { cards: DeckCard[]; start: number; onPick(i: number): void }): SceneHandle | null {
  return mountScene(canvas, 26, ({ scene, camera, pointer, listen }) => {
    scene.add(new T.AmbientLight("#ffffff", 0.55));
    const sun = new T.DirectionalLight("#ffffff", 0.5);
    sun.position.set(-2, 4, 9);
    scene.add(sun);
    const group = new T.Group();
    scene.add(group);

    const slab = new T.ExtrudeGeometry(rounded(W, H, 0.24), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 12 });
    slab.translate(0, 0, -0.05);
    let order = bringToFront(options.cards.map((_, i) => i), options.start);
    const cards = options.cards.map((card, i) => {
      const g = new T.Group();
      const front = new T.Mesh(face(W, H, 0.24), new T.MeshBasicMaterial({ map: cardFace(card, colours[i]) }));
      front.position.z = 0.024;
      g.add(new T.Mesh(slab, new T.MeshStandardMaterial({ color: colours[i], roughness: 0.6 })), front);
      group.add(g);
      const place = slot(order.indexOf(i));
      return { g, from: place, to: place, t: 1, up: 0, side: 0, dx: 0, dy: 0, lift: 0 };
    });

    let room = 1;
    let rise = 2;
    let over = -1;
    let drag: { i: number; x: number; y: number; far: number } | null = null;

    const arrange = (next: number[], mover = -1, side = 0) => {
      order = next;
      order.forEach((i, place) => {
        const c = cards[i];
        Object.assign(c, { from: c.g.position.clone(), to: slot(place), t: 0, dx: 0, dy: 0, up: i === mover && !side ? 1 : 0, side: i === mover ? side : 0 });
      });
    };
    const select = (i: number) => {
      if (order[0] !== i) arrange(bringToFront(order, i), i);
    };

    const ray = new T.Raycaster();
    const spot = new T.Vector2();
    const cardAt = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      spot.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
      ray.setFromCamera(spot, camera);
      const hit = ray.intersectObjects(cards.map((c) => c.g))[0];
      return hit ? cards.findIndex((c) => c.g === hit.object.parent) : -1;
    };
    listen(canvas, "pointerdown", (e) => {
      const i = cardAt(e);
      if (i < 0 || e.button) return;
      drag = { i, x: e.clientX, y: e.clientY, far: 0 };
      canvas.setPointerCapture(e.pointerId);
    });
    listen(canvas, "pointermove", (e) => {
      if (!drag) {
        over = cardAt(e);
        canvas.style.cursor = over < 0 ? "" : over === order[0] ? "grab" : "pointer";
        return;
      }
      const perPixel = (HALF_VIEW * camera.position.z * 2) / canvas.clientHeight;
      const [x, y] = [e.clientX - drag.x, e.clientY - drag.y];
      drag.far = Math.max(drag.far, Math.hypot(x, y));
      cards[drag.i].dx = Math.max(-room, Math.min(room, x * perPixel));
      cards[drag.i].dy = -y * perPixel;
      canvas.style.cursor = "grabbing";
    });
    listen(canvas, "pointerup", () => {
      if (!drag) return;
      const { i, far } = drag;
      drag = null;
      canvas.style.cursor = "";
      if (i !== order[0]) {
        select(i);
        options.onPick(i);
      } else if (far > 70) {
        arrange(sendToBack(order), i, cards[i].dx < 0 ? -1 : 1);
        options.onPick(order[0]);
      } else arrange(order);
    });
    listen(canvas, "pointercancel", () => {
      if (drag) arrange(order);
      drag = null;
    });
    listen(canvas, "pointerleave", () => (over = -1));

    return {
      select,
      resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        // These two match the canvas's place in stack-explorer.tsx.
        const side = Math.max(20, Math.min(88, innerWidth * 0.06));
        const extra = Math.max(0, Math.min(150, innerWidth * 0.2 - 100));
        const unit = Math.min((w - 2 * side) / 5.7, (h - 80 - extra) / 6.9);
        group.position.y = -0.95 - extra / 2 / unit;
        rise = Math.min(2.6, (h + extra) / 2 / unit - 2.3);
        room = Math.max(0.3, w / 2 / unit - 2.85);
        camera.position.z = h / unit / 2 / HALF_VIEW;
      },
      tick(t, dt, calm) {
        cards.forEach((c, i) => {
          c.t = calm ? 1 : Math.min(1, c.t + dt / 0.75);
          const swing = Math.sin(Math.PI * c.t);
          const held = drag?.i === i;
          c.lift += ((over === i && i !== order[0] && !drag ? 1 : 0) - c.lift) * (calm ? 1 : 0.18);
          c.g.position.lerpVectors(c.from, c.to, ease(c.t));
          c.g.position.x += c.side * swing * room + (held ? c.dx : 0);
          c.g.position.y += (c.up * rise + Math.abs(c.side) * 1.6) * swing + c.lift * 0.22 + (held ? c.dy : 0);
          c.g.position.z += held ? 0.15 : 0;
          c.g.rotation.z = (held ? -c.dx * 0.05 : 0) - c.side * swing * 0.25;
        });
        const k = calm ? 1 : 0.08;
        group.rotation.y += ((calm ? 0 : -0.12 + pointer.x * 0.13) - group.rotation.y) * k;
        group.rotation.x += ((calm ? 0 : -pointer.y * 0.06) - group.rotation.x) * k;
      },
    };
  });
}
