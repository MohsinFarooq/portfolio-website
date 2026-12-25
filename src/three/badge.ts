import * as T from "three";
import { SIDEWAYS_PHONE } from "@/lib/screens";
import { getStudio, mountScene, type SceneHandle } from "./engine";
import { palette } from "./palette";
import { addLights, drawn, face, rounded, setFont } from "./shapes";
import { CLIP_TO_CARD, createStrap, type Point } from "./strap";

export interface BadgeOptions {
  name: string;
  title: string;
  photo: ImageBitmap | HTMLImageElement | null;
  back: { line: string; small: string };
  /** The button people drag and press. It is kept on top of the card. */
  handle: HTMLElement;
}

const W = 2.5;
const H = 3.55;
const FACE_W = 750;
const FACE_H = 1065;
const LENGTHS = 48;
const STRAP_W = 0.36;
/** The strap length its print is drawn for; other lengths show a little more or less of it. */
const PRINT_LENGTH = 1.75;
/** The slot punched through the card, measured from the middle of the card. */
const SLOT = { w: 0.62, h: 0.15, y: H / 2 - 0.22 };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function frontFace({ photo, name, title }: BadgeOptions) {
  return drawn(FACE_W, FACE_H, (x, w, h) => {
    x.fillStyle = palette.raised;
    x.fillRect(0, 0, w, h);
    const box = { x: 48, y: 130, w: w - 96, h: 640 };
    x.save();
    x.beginPath();
    x.roundRect(box.x, box.y, box.w, box.h, 28);
    x.clip();
    x.fillStyle = palette.main;
    x.fillRect(box.x, box.y, box.w, box.h);
    if (photo) {
      const s = Math.max(box.w / photo.width, box.h / photo.height);
      const [pw, ph] = [photo.width * s, photo.height * s];
      x.drawImage(photo, box.x + (box.w - pw) / 2, box.y + (box.h - ph) * 0.1, pw, ph);
    }
    x.restore();
    x.fillStyle = palette.paper;
    setFont(x, 600, 84, true);
    x.fillText(name, 46, 880, w - 92);
    x.fillStyle = palette.main;
    setFont(x, 500, 42);
    x.fillText(title, 48, 952, w - 96);
  });
}

function backFace({ back }: BadgeOptions) {
  return drawn(FACE_W, FACE_H, (x, w, h) => {
    x.fillStyle = palette.raised;
    x.fillRect(0, 0, w, h);
    x.lineWidth = 3;
    for (let i = 0; i < 17; i++) {
      x.strokeStyle = i < 3 ? palette.warm : palette.main;
      x.globalAlpha = i < 3 ? 1 : 0.85 - i * 0.04;
      x.beginPath();
      for (let a = 0; a <= 180; a++) {
        const t = (a / 90) * Math.PI;
        const r = 16 + i * 29 + Math.sin(t * 3 + i * 0.25) * i * 2.6 + Math.cos(t * 2 - i * 0.15) * i * 3.4;
        x.lineTo(w * 0.56 + Math.cos(t) * r, h * 0.4 + Math.sin(t) * r * 0.82);
      }
      x.stroke();
    }
    x.globalAlpha = 1;
    x.fillStyle = palette.raised;
    x.fillRect(0, 800, w, 265);
    x.fillStyle = palette.paper;
    setFont(x, 600, 58, true);
    x.fillText(back.line, 48, 900);
    x.fillStyle = palette.main;
    setFont(x, 500, 38);
    x.fillText(back.small, 48, 962);
  });
}

const slot = () => new T.Path(rounded(SLOT.w, SLOT.h, SLOT.h / 2 - 0.001).getPoints(12).map((p) => p.setY(p.y + SLOT.y)).reverse());

/** A long metal loop that goes through the slot: down in front of the card and up behind it. */
function loop() {
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return new T.Vector3(0, Math.sin(a) * 0.25, Math.cos(a) * 0.17);
  });
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 96, 0.034, 12, true);
  return g.rotateY(0.95);
}

function makeCard(options: BadgeOptions) {
  const card = new T.Group();
  const body = new T.Group();
  card.add(body);
  const add = (to: T.Group, shape: T.BufferGeometry, look: T.Material, y = 0, z = 0) => {
    const mesh = new T.Mesh(shape, look);
    mesh.position.set(0, y, z);
    if (z < 0) mesh.rotation.y = Math.PI;
    to.add(mesh);
  };
  const outline = rounded(W, H, 0.2);
  outline.holes.push(slot());
  const slab = new T.ExtrudeGeometry(outline, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 12 });
  add(body, slab.translate(0, 0, -0.03), new T.MeshStandardMaterial({ color: palette.edge, roughness: 0.35 }));
  add(body, face(W, H, 0.2, slot()), new T.MeshStandardMaterial({ map: frontFace(options), roughness: 0.42 }), 0, 0.064);
  add(body, face(W, H, 0.2, slot()), new T.MeshStandardMaterial({ map: backFace(options), roughness: 0.42 }), 0, -0.064);
  const metal = new T.MeshStandardMaterial({ color: "#DCE3E4", roughness: 0.28, metalness: 0.7, envMap: getStudio(), envMapIntensity: 1.1 });
  // The loop turns with the card; the swivel, collar and clamp above it stay with the strap.
  add(body, loop(), metal, SLOT.y + 0.2);
  add(card, new T.CylinderGeometry(0.05, 0.05, 0.12, 24), metal, H / 2 + 0.2);
  add(card, new T.CylinderGeometry(0.1, 0.075, 0.07, 32), metal, H / 2 + 0.23);
  const clamp = new T.ExtrudeGeometry(rounded(0.42, 0.2, 0.05), { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 4, curveSegments: 8 });
  add(card, clamp.translate(0, 0, -0.04), metal, H / 2 + 0.35);
  return { card, body };
}

function makeRibbon(name: string) {
  const print = drawn(Math.round((256 * PRINT_LENGTH) / STRAP_W), 256, (x, w, h) => {
    x.fillStyle = palette.main;
    x.fillRect(0, 0, w, h);
    x.fillStyle = palette.ink;
    // Stitching along both edges.
    x.globalAlpha = 0.28;
    x.fillRect(0, 16, w, 5);
    x.fillRect(0, h - 21, w, 5);
    x.globalAlpha = 1;
    setFont(x, 600, 116);
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(name, w * 0.47, h / 2 + 6, w * 0.76);
  });
  const position = new Float32Array((LENGTHS + 1) * 6);
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= LENGTHS; i++) {
    const u = i / LENGTHS;
    uv.push(u, 1, u, 0);
    const a = i * 2;
    if (i < LENGTHS) index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(position, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ map: print, side: T.DoubleSide }));
  mesh.frustumCulled = false;
  return {
    mesh,
    /** Keeps the name its proper shape on a strap of this length. */
    fit(length: number) {
      print.repeat.x = length / PRINT_LENGTH;
      print.offset.x = (1 - print.repeat.x) / 2;
    },
    /** Lays the ribbon along a curve from the top of the screen to the clip. */
    lay(from: Point, c1: Point, c2: Point, to: Point, half: number) {
      const at = (s: number) => {
        const q = 1 - s;
        const mix = (k: "x" | "y") => q * q * q * from[k] + 3 * q * q * s * c1[k] + 3 * q * s * s * c2[k] + s * s * s * to[k];
        return { x: mix("x"), y: mix("y") };
      };
      for (let i = 0; i <= LENGTHS; i++) {
        const a = at(Math.max(0, i - 0.5) / LENGTHS);
        const b = at(Math.min(LENGTHS, i + 0.5) / LENGTHS);
        const p = at(i / LENGTHS);
        const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const sx = (-(b.y - a.y) / l) * half;
        const sy = ((b.x - a.x) / l) * half;
        position.set([p.x + sx, p.y + sy, -0.02, p.x - sx, p.y - sy, -0.02], i * 6);
      }
      g.attributes.position.needsUpdate = true;
    },
  };
}

/** A name badge on a stretchy lanyard: drag it, let go and it bounces back; press it and it turns over. */
export function mountBadge(canvas: HTMLCanvasElement, options: BadgeOptions): SceneHandle | null {
  const { handle } = options;
  return mountScene(canvas, 28, ({ scene, camera, pointer, listen }) => {
    addLights(scene);
    const { card, body } = makeCard(options);
    const ribbon = makeRibbon(options.name);
    scene.add(card, ribbon.mesh);

    const strap = createStrap({ x: 0, y: 0 }, 5);
    let unit = 84; // pixels per scene unit
    let w = 1;
    let h = 1;
    let started = false;
    let spin = 0;
    let goal = 0;
    let spinSpeed = 0;
    let down: { x: number; y: number; far: boolean } | null = null;
    let lastLook = "";

    const sidewaysPhone = matchMedia(SIDEWAYS_PHONE);
    let sideways = false;

    const flip = () => void (goal += Math.PI);
    const centre = (): Point => ({ x: strap.x + CLIP_TO_CARD * Math.sin(strap.angle), y: strap.y - CLIP_TO_CARD * Math.cos(strap.angle) });
    const toScene = (e: PointerEvent): Point => {
      const b = canvas.getBoundingClientRect();
      return { x: (e.clientX - b.left - w / 2) / unit, y: (h / 2 - (e.clientY - b.top)) / unit };
    };

    handle.style.cursor = "grab";
    listen(handle, "pointerdown", (e) => {
      if (e.button) return;
      handle.setPointerCapture(e.pointerId);
      const p = toScene(e);
      const c = centre();
      const [dx, dy, cos, sin] = [p.x - c.x, p.y - c.y, Math.cos(strap.angle), Math.sin(strap.angle)];
      strap.hold(p, { x: dx * cos + dy * sin, y: -dx * sin + dy * cos });
      down = { x: e.clientX, y: e.clientY, far: false };
      handle.style.cursor = "grabbing";
    });
    listen(handle, "pointermove", (e) => {
      if (!down) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.far = true;
      const p = toScene(e);
      const side = Math.max(0.5, w / 2 / unit - 1.5);
      strap.hold({ x: clamp(p.x, -side, side), y: clamp(p.y, -h / 2 / unit + 2, h / 2 / unit - 1.2) });
    });
    let dragged = false;
    const release = () => {
      if (!down) return;
      dragged = down.far;
      down = null;
      strap.hold(null);
      handle.style.cursor = "grab";
    };
    listen(handle, "pointerup", release);
    listen(handle, "pointercancel", release);
    listen(handle, "lostpointercapture", release);
    // Covers taps, Enter and Space (which have no detail). A drag ends in a click too, so skip that one.
    listen(handle, "click", (e) => {
      if (!dragged || e.detail === 0) flip();
      dragged = false;
    });

    // The sizes and places here match the still's in badge.tsx.
    const resize = () => {
      sideways = sidewaysPhone.matches;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const slim = w <= 1060;
      const phone = w <= 600;
      unit = sideways ? 56 : phone ? 64 : slim ? 74 : 84;
      const length = slim ? 1.55 : 1.75;
      camera.position.z = h / unit / 2 / Math.tan((14 * Math.PI) / 180);
      const rest = { x: (slim && !sideways ? 0 : Math.min(0.275 * w, 433)) / unit, y: h / 2 / unit + 0.05 - length };
      down = null;
      ribbon.fit(length);
      strap.resize(rest, w / 2 / unit - (phone || sideways ? 1.35 : 1.75), length);
      lastLook = "";
    };

    return {
      flip,
      resize,
      tick(t, dt, calm) {
        // A window can get shorter without the canvas changing size.
        if (sideways !== sidewaysPhone.matches) resize();
        if (!started) {
          started = true;
          if (!calm) strap.push(3);
        }
        if (calm) {
          if (!down) strap.settle();
          spin = goal;
        } else {
          spinSpeed += ((goal - spin) * 60 - spinSpeed * 9) * dt;
          spin += spinSpeed * dt;
        }
        if (!calm || down) for (let i = 0; i < 8; i++) strap.step(dt / 8);

        const turn = spin + (calm ? 0 : pointer.x * 0.2);
        const nod = calm ? 0 : -pointer.y * 0.07;
        body.rotation.y += (turn - body.rotation.y) * (calm ? 1 : 0.35);
        body.rotation.x = nod;
        const look = [strap.x, strap.y, strap.angle, body.rotation.y, nod].map((v) => v.toFixed(3)).join();
        if (look === lastLook) return false;
        lastLook = look;

        const c = centre();
        const { anchor, length, angle } = strap;
        card.position.set(c.x, c.y, 0);
        card.rotation.z = angle;

        // A slack strap bows out to one side; a tight one runs straight.
        const dx = strap.x - anchor.x;
        const dy = strap.y - anchor.y;
        const d = Math.hypot(dx, dy) || 1e-3;
        const pull = clamp((d - length) / length + 0.35, 0, 1);
        const bow = clamp(-strap.speed * 0.03, -0.5, 0.5) + Math.sqrt(Math.max(0, length - d) * length) * 0.55;
        const reach = d * 0.36;
        const ux = (dx / d) * pull;
        const uy = (dy / d) * pull - (1 - pull);
        const l = Math.hypot(ux, uy) || 1;
        ribbon.lay(
          anchor,
          { x: anchor.x + (ux / l) * reach + bow, y: anchor.y + (uy / l) * reach },
          { x: strap.x - Math.sin(angle) * reach + bow, y: strap.y + Math.cos(angle) * reach },
          strap,
          (STRAP_W / 2) * Math.max(0.5, Math.sqrt(length / Math.max(length, d))),
        );
        handle.style.width = `${W * unit}px`;
        handle.style.height = `${H * unit}px`;
        handle.style.transform = `translate(${w / 2 + (c.x - W / 2) * unit}px, ${h / 2 - (c.y + H / 2) * unit}px) rotate(${-angle}rad)`;
      },
    };
  });
}
