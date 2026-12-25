import * as T from "three";
import { palette } from "./palette";

export function addLights(scene: T.Scene) {
  scene.add(new T.HemisphereLight("#ffffff", palette.ground, 0.75));
  const sun = new T.DirectionalLight("#ffffff", 0.75);
  sun.position.set(-4, 6, 8);
  scene.add(sun);
}

export function rounded(w: number, h: number, r: number) {
  const s = new T.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A flat rounded card face that shows a whole picture. */
export function face(w: number, h: number, r: number, hole?: T.Path) {
  const shape = rounded(w, h, r);
  if (hole) shape.holes.push(hole);
  const g = new T.ShapeGeometry(shape, 12);
  const p = g.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return g;
}

/** A texture drawn with the 2D canvas. Wait for document.fonts.ready before drawing text. */
export function drawn(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!, w, h);
  const t = new T.CanvasTexture(canvas);
  t.encoding = T.sRGBEncoding;
  t.anisotropy = 8;
  return t;
}

/** Sets the site's own font; its name is chosen by next/font at build time. */
export function setFont(x: CanvasRenderingContext2D, weight: number, px: number, tight = false) {
  x.font = `${weight} ${px}px ${getComputedStyle(document.body).fontFamily}`;
  if ("letterSpacing" in x) x.letterSpacing = tight ? `${-px * 0.03}px` : "0px";
}
