import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "./contact-form";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const message = () => screen.getByLabelText("Message") as HTMLTextAreaElement;

async function fillAndSend(send: () => Promise<void>) {
  render(<ContactForm send={send} />);
  await userEvent.type(screen.getByLabelText("Name"), "Asha");
  await userEvent.type(screen.getByLabelText("Email"), "Asha@Example.com");
  await userEvent.type(message(), "Hello there");
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
}

test("a failed send keeps the message and says so", async () => {
  await fillAndSend(vi.fn().mockRejectedValue(new Error("offline")));
  expect(message().value).toBe("Hello there");
  expect(screen.getByRole("alert").textContent).toContain("mohsinfarooq.ca@gmail.com");
  expect((screen.getByRole("button", { name: "Send message" }) as HTMLButtonElement).disabled).toBe(false);
});

test("pressing Send twice sends once", async () => {
  const send = vi.fn(() => new Promise<void>(() => {}));
  await fillAndSend(send);
  await userEvent.click(screen.getByRole("button", { name: "Sending…" }));
  await userEvent.type(screen.getByLabelText("Name"), "{Enter}");
  expect(send).toHaveBeenCalledTimes(1);
});

test("success clears the form and confirms", async () => {
  await fillAndSend(vi.fn().mockResolvedValue(undefined));
  expect(screen.getByRole("status").textContent).toBe("Thanks, your message is on its way. I’ll reply by email.");
  expect(message().value).toBe("");
});

test("offline turns sending off, and coming back online turns it on", () => {
  const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  render(<ContactForm />);
  const button = screen.getByRole("button", { name: "Send message" }) as HTMLButtonElement;
  expect(button.disabled).toBe(true);
  expect(screen.getByText(/You’re offline/)).toBeTruthy();
  online.mockReturnValue(true);
  act(() => void dispatchEvent(new Event("online")));
  expect(button.disabled).toBe(false);
});
