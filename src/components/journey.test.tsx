import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { journey } from "@/content/experience";
import Journey from "./journey";

afterEach(cleanup);

test("the journey starts today and shows the picked stop", async () => {
  render(<Journey stops={journey} />);
  expect(screen.getByRole("status").textContent).toContain("Today");
  await userEvent.click(screen.getByRole("button", { name: /Sep 2022/ }));
  expect(screen.getByRole("status").textContent).toContain("Joined Cyberspark as an intern");
  expect(screen.getByRole("button", { name: /Sep 2022/ }).getAttribute("aria-pressed")).toBe("true");
});
