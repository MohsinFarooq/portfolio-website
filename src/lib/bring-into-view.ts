/** Scrolls to an element, without the glide for people who prefer less motion. */
export function bringIntoView(el: HTMLElement | null, block: ScrollLogicalPosition) {
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el?.scrollIntoView?.({ block, behavior: calm ? "auto" : "smooth" });
}
