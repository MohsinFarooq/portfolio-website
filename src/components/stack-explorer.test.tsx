import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stack } from "@/content/stack";
import StackExplorer from "./stack-explorer";

afterEach(cleanup);

test("picking a category marks it as pressed and keeps every category listed", async () => {
  render(<StackExplorer stack={stack} />);
  expect(screen.getByRole("button", { name: "Frontend" }).getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: "Backend" }));
  expect(screen.getByRole("button", { name: "Backend" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Frontend" }).getAttribute("aria-pressed")).toBe("false");
  expect(screen.getByText("Spring Boot")).toBeTruthy();
  expect(screen.getByText("Angular")).toBeTruthy();
});

const mountDeck = vi.hoisted(() => vi.fn());
vi.mock("@/three/deck", () => ({ mountDeck }));

test("a category picked while the cards are loading is the one in front", async () => {
  let fontsReady = () => {};
  const ready = new Promise<void>((done) => (fontsReady = done));
  const asked = vi.fn(() => ready);
  Object.defineProperty(document, "fonts", { configurable: true, value: { get ready() { return asked(); } } });
  render(<StackExplorer stack={stack} />);
  await vi.waitFor(() => expect(asked).toHaveBeenCalled());
  await userEvent.click(screen.getByRole("button", { name: "Backend" }));
  fontsReady();
  await vi.waitFor(() => expect(mountDeck).toHaveBeenCalled());
  expect(mountDeck.mock.calls[0][1].start).toBe(1);
});
