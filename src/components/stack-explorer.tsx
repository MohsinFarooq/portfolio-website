"use client";

import { useState } from "react";
import type { stack as Stack } from "@/content/stack";
import SceneCanvas from "./scene-canvas";
import TechIcon from "./tech-icon";

const bars = ["bg-main", "bg-warm", "bg-text", "bg-mid"];

export default function StackExplorer({ stack }: { stack: typeof Stack }) {
  const [picked, setPicked] = useState(0);
  return (
    <section className="gutter flex flex-wrap items-center gap-x-14 gap-y-6 pb-[clamp(48px,5vw,80px)]">
      <div className="relative z-10 min-w-0 flex-[1_1_320px]">
        {stack.map(({ name, items }, i) => (
          <div key={name} className="border-t border-line pb-[22px] pt-3">
            <h2>
              <button
                type="button"
                aria-pressed={picked === i}
                onClick={() => setPicked(i)}
                className="group flex min-h-[52px] w-full items-center gap-3.5 text-left text-small transition-colors hover:text-main aria-pressed:text-main"
              >
                <span aria-hidden className={`h-3 w-[22px] rounded transition-[width] duration-300 ease-out group-aria-pressed:w-11 ${bars[i]}`} />
                {name}
              </button>
            </h2>
            <ul className="mt-1.5 flex flex-wrap gap-x-[26px] gap-y-2.5">
              {items.map(({ name, icon }) => (
                <li key={name} className="flex min-h-8 items-center gap-2.5 text-[17px]">
                  <span className="text-quiet">
                    <TechIcon name={icon} />
                  </span>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="relative h-[clamp(440px,48vw,660px)] min-w-0 flex-[1.25_1_330px]">
        <SceneCanvas name="deck" label="The four parts of the stack as a deck of cards" />
      </div>
    </section>
  );
}
