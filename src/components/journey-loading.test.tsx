import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { journey } from "@/content/experience";
import Journey from "./journey";

afterEach(cleanup);

// In a file of its own, because the held-back download would hold up other tests too.
const terrain = vi.hoisted(() => {
  let open = () => {};
  const gate = new Promise<void>((done) => (open = done));
  return { mountTerrain: vi.fn(), asked: vi.fn(), gate, open: () => open() };
});
vi.mock("@/three/terrain", async () => {
  terrain.asked();
  await terrain.gate;
  return { mountTerrain: terrain.mountTerrain };
});

test("a stop picked while the trail is loading is where it starts", async () => {
  render(<Journey stops={journey} />);
  await vi.waitFor(() => expect(terrain.asked).toHaveBeenCalled());
  await userEvent.click(screen.getByRole("button", { name: /Sep 2022/ }));
  terrain.open();
  await vi.waitFor(() => expect(terrain.mountTerrain).toHaveBeenCalled());
  expect(terrain.mountTerrain.mock.calls.at(-1)![1].start).toBe(1);
});
