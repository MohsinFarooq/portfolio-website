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
