import * as T from "three";

export interface SceneHandle {
  dispose(): void;
  select?(i: number): void;
  flip?(): void;
}

export interface SceneContext {
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  /** -1 to 1 across the canvas, and a little beyond it. */
  pointer: { x: number; y: number };
  /** Wakes the scene, and removes itself when the scene goes. */
  listen<K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void): void;
}

export interface SceneParts {
  /** Return false to keep the last picture. `calm` means reduced motion. */
  tick(t: number, dt: number, calm: boolean): boolean | void;
  resize?(aspect: number): void;
  /** Runs after drawing, to line up page elements with the scene. */
  after?(): void;
  select?(i: number): void;
  flip?(): void;
}

T.ColorManagement.legacyMode = false;

let renderer: T.WebGLRenderer | null = null;
let width = 1;
let height = 1;
const live = new Set<HTMLCanvasElement>();

/** One renderer draws every scene on the site; browsers limit how many a page may have. */
function getRenderer() {
  if (renderer) return renderer;
  try {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.outputEncoding = T.sRGBEncoding;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.setScissorTest(true);
    width = height = 1;
    r.domElement.addEventListener("webglcontextlost", () => {
      if (renderer !== r) return;
      renderer = null;
      studio = null;
      live.forEach((canvas) => canvas.dispatchEvent(new Event("scene:lost")));
    });
    renderer = r;
  } catch {
    return null;
  }
  return renderer;
}

if (process.env.NEXT_PUBLIC_SCENE_DEBUG === "1" && typeof window !== "undefined")
  Object.assign(window, {
    __scenes: {
      get live() {
        return live.size;
      },
      get geometries() {
        return renderer?.info.memory.geometries;
      },
      get textures() {
        return renderer?.info.memory.textures;
      },
      lose: () => renderer?.forceContextLoss(),
    },
  });

function free(scene: T.Scene) {
  scene.traverse((o) => {
    if (o instanceof T.Light) o.dispose();
    if (!(o instanceof T.Mesh || o instanceof T.LineSegments)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) {
      m.map?.dispose();
      m.bumpMap?.dispose();
      m.dispose();
    }
  });
}

/** Runs a scene on a canvas until disposed. Returns null when 3D isn't available. */
export function mountScene(canvas: HTMLCanvasElement, fov: number, build: (c: SceneContext) => SceneParts): SceneHandle | null {
  const flat = canvas.getContext("2d");
  if (!flat || !getRenderer()) return null;

  const stop = new AbortController();
  const { signal } = stop;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(fov, 1, 0.1, 200);
  const pointer = { x: 0, y: 0 };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const parts = build({
    scene,
    camera,
    canvas,
    pointer,
    listen: (el, type, fn) =>
      el.addEventListener(
        type,
        (e) => {
          fn(e);
          wake();
        },
        { signal },
      ),
  });

  let seen = false;
  let frame = 0;
  let last = 0;
  let ready = false;
  let awakeUntil = 0;
  let resized = true;
  let fitted = false;

  const draw = () => {
    const r = getRenderer();
    if (!r) return;
    const w = canvas.width;
    const h = canvas.height;
    if (w > width || h > height) r.setSize((width = Math.max(w, width)), (height = Math.max(h, height)), false);
    r.setViewport(0, 0, w, h);
    r.setScissor(0, 0, w, h);
    r.clear();
    r.render(scene, camera);
    flat.clearRect(0, 0, w, h);
    flat.drawImage(r.domElement, 0, height - h, w, h, 0, 0, w, h);
  };

  const loop = (now: number) => {
    frame = 0;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (fitted && (parts.tick(now / 1000, dt, reduced.matches) !== false || resized)) {
      resized = false;
      draw();
      parts.after?.();
      if (!ready) {
        ready = true;
        canvas.dispatchEvent(new Event("scene:ready"));
      }
    }
    // With reduced motion nothing moves by itself, so rest until something happens.
    if (seen && (!reduced.matches || now < awakeUntil)) frame = requestAnimationFrame(loop);
  };

  const wake = () => {
    awakeUntil = performance.now() + 600;
    if (!seen || frame || signal.aborted) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const sharp = Math.min(devicePixelRatio || 1, 2);
    const [wide, tall] = [Math.round(w * sharp), Math.round(h * sharp)];
    // Setting a size clears the canvas, so skip it when nothing changed.
    if (!wide || !tall || (fitted && wide === canvas.width && tall === canvas.height)) return;
    fitted = true;
    canvas.width = wide;
    canvas.height = tall;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    parts.resize?.(w / h);
    resized = true;
    wake();
  };

  const sizes = new ResizeObserver(fit);
  sizes.observe(canvas);
  fit();

  const sight = new IntersectionObserver((entries) => {
    seen = entries[entries.length - 1].isIntersecting;
    if (seen) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  sight.observe(canvas);

  const follow = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    pointer.x = Math.max(-1.5, Math.min(1.5, ((e.clientX - b.left) / b.width) * 2 - 1));
    pointer.y = Math.max(-1.5, Math.min(1.5, 1 - ((e.clientY - b.top) / b.height) * 2));
    wake();
  };
  for (const type of ["pointermove", "pointerdown", "pointerup"] as const) addEventListener(type, follow, { passive: true, signal });
  reduced.addEventListener("change", wake, { signal });
  live.add(canvas);

  return {
    select: parts.select && ((i) => (parts.select!(i), wake())),
    flip: parts.flip && (() => (parts.flip!(), wake())),
    dispose() {
      if (signal.aborted) return;
      stop.abort();
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      live.delete(canvas);
      free(scene);
    },
  };
}

let studio: T.Texture | null = null;

/** Soft panels of light for the glossy objects to reflect. Made once. */
export function getStudio() {
  const r = getRenderer();
  if (studio || !r) return studio;
  const room = new T.Scene();
  room.background = new T.Color("#1c2b2f");
  const panels = [
    [-5, 5, 4, 5, 3, 5],
    [6, 2, 3, 2, 6, 2.4],
    [0, -6, 2, 8, 2, 0.6],
    [1, 7, -3, 7, 2, 3],
  ];
  for (const [x, y, z, w, h, k] of panels) {
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const maker = new T.PMREMGenerator(r);
  studio = maker.fromScene(room, 0.04).texture;
  maker.dispose();
  free(room);
  return studio;
}
