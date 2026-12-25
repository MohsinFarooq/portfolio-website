"use client";

import { useRef, useState } from "react";
import type { stack as Stack } from "@/content/stack";
import type { DeckCard } from "@/three/deck";
import { bringIntoView } from "@/lib/bring-into-view";
import type { SceneHandle } from "@/three/engine";
import SceneCanvas, { type LoadScene } from "./scene-canvas";
import TechIcon from "./tech-icon";

const bars = ["bg-main", "bg-warm", "bg-text", "bg-mid"];

export default function StackExplorer({ stack }: { stack: typeof Stack }) {
  const [picked, setPicked] = useState(0);
  /** The same, readable once the 3D has finished loading. */
  const latest = useRef(0);
  const lists = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const deck = useRef<SceneHandle | null>(null);

  // The cards reuse the icons already on the page, so none is downloaded twice.
  const readCards = (): DeckCard[] =>
    [...lists.current!.querySelectorAll("ul")].map((list, i) => ({
      name: stack[i].name,
      items: [...list.querySelectorAll("svg")].map((svg, k) => ({
        name: stack[i].items[k].name,
        size: Math.max(svg.viewBox.baseVal.width, svg.viewBox.baseVal.height),
        paths: [...svg.querySelectorAll("path")].map((p) => p.getAttribute("d")!),
      })),
    }));

  const show = (i: number) => {
    latest.current = i;
    setPicked(i);
  };
  const pick = (i: number) => {
    show(i);
    deck.current?.select?.(i);
    // On small screens the cards sit below the list, where the change would go unseen.
    const below = cards.current!.offsetTop >= lists.current!.offsetTop + lists.current!.offsetHeight;
    if (below) bringIntoView(cards.current, "center");
  };

  const load: LoadScene = async (canvas) => {
    const [{ mountDeck }] = await Promise.all([import("@/three/deck"), document.fonts.ready]);
    if (!lists.current) return null;
    return (deck.current = mountDeck(canvas, { cards: readCards(), start: latest.current, onPick: show }));
  };
  return (
    <section className="gutter flex flex-wrap items-center gap-x-14 gap-y-6 pb-[clamp(48px,5vw,80px)]">
      <div ref={lists} className="relative z-10 min-w-0 flex-[1_1_320px]">
        {stack.map(({ name, items }, i) => (
          <div key={name} className="border-t border-line pb-[22px] pt-3">
            <h2>
              <button
                type="button"
                aria-pressed={picked === i}
                onClick={() => pick(i)}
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
      <div ref={cards} className="relative h-[clamp(440px,48vw,660px)] min-w-0 flex-[1.25_1_330px]">
        {/* Wider and taller than its column, so a card pulled away isn't cut off. */}
        <div className="absolute -left-[--side] -top-[--above] h-[calc(100%+var(--above)+40px)] w-[calc(100%+2*var(--side))] touch-pan-y [--above:calc(40px+clamp(0px,20vw-100px,150px))] [--side:clamp(20px,6vw,88px)] [&_canvas]:touch-pan-y">
          <SceneCanvas name="deck" label="The four parts of the stack as a deck of cards" load={load} smallStill={1060} stillClass="left-[--side] top-[--above] h-[calc(100%-var(--above)-40px)] w-[calc(100%-2*var(--side))] object-contain" />
        </div>
      </div>
    </section>
  );
}
