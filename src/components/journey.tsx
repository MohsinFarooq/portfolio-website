"use client";

import { useRef, useState } from "react";
import type { journey } from "@/content/experience";
import type { SceneHandle } from "@/three/engine";
import SceneCanvas, { type LoadScene } from "./scene-canvas";

export default function Journey({ stops }: { stops: typeof journey }) {
  const [at, setAt] = useState(stops.length - 1);
  /** The same, readable once the 3D has finished loading. */
  const latest = useRef(at);
  const label = useRef<HTMLDivElement>(null);
  const trail = useRef<SceneHandle | null>(null);

  const show = (i: number) => {
    latest.current = i;
    setAt(i);
  };

  const load: LoadScene = async (canvas) => {
    const { mountTerrain } = await import("@/three/terrain");
    if (!label.current) return null;
    return (trail.current = mountTerrain(canvas, { stops: stops.map((s) => s.at), start: latest.current, onPick: show, label: label.current }));
  };

  return (
    <>
      <div className="relative overflow-x-clip h-[clamp(300px,34vw,480px)] mt-7 trail:mt-14 roomy:-mt-[70px]">
        <SceneCanvas name="trail" label="A trail climbing a mountain, with a stop for each step of the journey" load={load} smallStill={449} eager stillClass="left-1/2 top-0 h-full w-auto -translate-x-1/2" />
        <div
          ref={label}
          role="status"
          className="pointer-events-none absolute left-[min(75%,calc(100%-84px))] top-[23%] w-max max-w-[168px] -translate-x-1/2 translate-y-[calc(-100%-22px)] rounded-xl border border-line bg-raised px-3.5 py-2 text-center text-[15px] trail:left-[calc(50%+clamp(89px,10.1vw,143px))] trail:top-[12%] leading-[1.3]"
        >
          <strong className="block font-semibold text-warm">{stops[at].when}</strong>
          {stops[at].what}
        </div>
      </div>
      <div role="group" aria-label="Steps of the journey" className="gutter relative grid grid-cols-5">
        {stops.map(({ when, what }, i) => (
          <button
            key={when}
            type="button"
            aria-pressed={at === i}
            onClick={() => {
              show(i);
              trail.current?.select?.(i);
            }}
            className={`flex min-h-12 flex-col gap-0.5 border-t-[3px] py-3.5 pr-2 text-left text-[15px] leading-[1.35] text-quiet transition-colors hover:text-text aria-pressed:text-text sm:pr-3.5 sm:text-[17px] ${at >= i ? "border-warm" : "border-line"}`}
          >
            <strong className="font-semibold">{when}</strong>
            <span className="hidden text-base sm:block">{what}</span>
          </button>
        ))}
      </div>
    </>
  );
}
