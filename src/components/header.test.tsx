import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Header from "./header";

afterEach(cleanup);

test("menu opens, closes with Escape and returns focus", async () => {
  render(<Header />);
  const button = screen.getByRole("button", { name: "Open menu" });
  await userEvent.click(button);
  expect(document.documentElement.dataset.menu).toBe("open");
  expect(screen.getByRole("navigation", { name: "Menu" })).toBeTruthy();
  await userEvent.keyboard("{Escape}");
  expect(document.documentElement.dataset.menu).toBeUndefined();
  expect(document.activeElement).toBe(button);
});

test("following a menu link closes the menu", async () => {
  render(<Header />);
  await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const link = screen.getByRole("navigation", { name: "Menu" }).querySelector("a")!;
  link.addEventListener("click", (e) => e.preventDefault());
  await userEvent.click(link);
  expect(document.documentElement.dataset.menu).toBeUndefined();
});
