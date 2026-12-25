"use client";

import { useEffect, useRef, useState } from "react";
import type { SceneHandle } from "@/three/engine";

export type LoadScene = (canvas: HTMLCanvasElement) => Promise<SceneHandle | null>;

interface Props {
  /** Also the name of its still: public/images/stills/<name>.webp. Run `npm run stills` after changing a scene. */
  name: string;
  label: string;
  load: LoadScene;
  /** Has a second still, <name>-small.webp, for screens up to this many pixels wide. */
  smallStill?: number;
  /** Visible as soon as the page opens. */
  eager?: boolean;
  stillClass?: string;
}

type Hints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

const RETRIES = 3;

const idle = () =>
  new Promise<void>((done) => {
    // Safari has no requestIdleCallback.
    if ("requestIdleCallback" in window) requestIdleCallback(() => done(), { timeout: 1500 });
    else setTimeout(done, 1);
  });

const pageLoaded = () =>
  new Promise<void>((done) => {
    if (document.readyState === "complete") done();
    else addEventListener("load", () => done(), { once: true });
  });

/** Scenes start one at a time, so the page stays quick to scroll and tap. */
let queue = Promise.resolve();
const takeTurn = (start: () => Promise<void>) => {
  queue = queue.then(pageLoaded).then(idle).then(start).catch(() => {});
};

/** Shows a still image straight away, and swaps in the 3D scene once it can draw. */
export default function SceneCanvas({ name, label, load, smallStill, eager, stillClass = "inset-0 h-full w-full object-contain" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(load);
  const [live, setLive] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    latest.current = load;
  });

  useEffect(() => {
    const el = canvas.current!;
    const { deviceMemory = 8, connection } = navigator as Hints;
    if (deviceMemory <= 2 || connection?.saveData) return;

    let gone = false;
    let handle: SceneHandle | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const start = () =>
      takeTurn(async () => {
        if (gone) return;
        const made = await latest.current(el).catch(() => null);
        if (gone) made?.dispose();
        else handle = made;
      });
    const ready = () => setLive(true);
    // Phones may take the 3D away while another app is open, so try again.
    const lost = () => {
      setLive(false);
      handle?.dispose();
      handle = null;
      if (attempt < RETRIES) retry = setTimeout(() => setAttempt(attempt + 1), 1000);
    };
    el.addEventListener("scene:ready", ready);
    el.addEventListener("scene:lost", lost);

    let near: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      near = new IntersectionObserver(
        (entries) => {
          if (!entries[entries.length - 1].isIntersecting) return;
          near!.disconnect();
          start();
        },
        { rootMargin: "300px" },
      );
      near.observe(box.current!);
    } else start();

    return () => {
      gone = true;
      near?.disconnect();
      clearTimeout(retry);
      el.removeEventListener("scene:ready", ready);
      el.removeEventListener("scene:lost", lost);
      handle?.dispose();
    };
  }, [attempt]);

  const still = `/images/stills/${name}`;
  return (
    <div ref={box} data-scene={name} data-live={live} role="img" aria-label={label} className="relative h-full w-full">
      <picture className={`absolute inset-0 block overflow-hidden transition-opacity duration-200 ${live ? "opacity-0 delay-200" : ""}`}>
        {smallStill && <source media={`(max-width: ${smallStill}px)`} srcSet={`${still}-small.webp`} />}
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed, and must work offline */}
        <img src={`${still}.webp`} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" className={`absolute max-w-none ${stillClass}`} />
      </picture>
      <canvas ref={canvas} aria-hidden className={`absolute inset-0 block h-full w-full transition-opacity duration-200 ${live ? "" : "opacity-0"}`} />
    </div>
  );
}
