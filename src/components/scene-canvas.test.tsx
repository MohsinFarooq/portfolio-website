import { act, cleanup, render, screen } from "@testing-library/react";
import type { SceneHandle } from "@/three/engine";
import SceneCanvas from "./scene-canvas";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "deviceMemory");
});

const box = () => screen.getByRole("img", { name: "A trophy" });
const show = (load: () => Promise<SceneHandle | null>) => render(<SceneCanvas name="trophy" label="A trophy" load={load} />);
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 20))));

test("shows the still first, then the scene after its first frame", async () => {
  show(async () => ({ dispose() {} }));
  await settle();
  expect(box().dataset.live).toBe("false");
  expect(box().querySelector("img")!.getAttribute("src")).toBe("/images/stills/trophy.webp");
  act(() => void box().querySelector("canvas")!.dispatchEvent(new Event("scene:ready")));
  expect(box().dataset.live).toBe("true");
});

test("the still stays when the 3D file can't load", async () => {
  show(() => Promise.reject(new Error("gone")));
  await settle();
  expect(box().dataset.live).toBe("false");
});

test("leaving the page stops the scene, even if it was still loading", async () => {
  const dispose = vi.fn();
  let done!: (h: SceneHandle) => void;
  const { unmount } = show(() => new Promise((r) => (done = r)));
  await settle();
  unmount();
  done({ dispose });
  await settle();
  expect(dispose).toHaveBeenCalledOnce();
});

test("a weak device keeps the still and never loads the 3D", async () => {
  Object.defineProperty(navigator, "deviceMemory", { value: 2, configurable: true });
  const load = vi.fn(async () => null);
  show(load);
  await settle();
  expect(load).not.toHaveBeenCalled();
});
