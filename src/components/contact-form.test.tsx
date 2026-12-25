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

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const errorOf = (field: HTMLElement) => {
  const id = field.getAttribute("aria-describedby");
  return id ? document.getElementById(id)?.textContent : undefined;
};

test("every empty field explains itself, and the first one gets the focus", async () => {
  const send = vi.fn();
  render(<ContactForm send={send} />);
  await press("Send message");
  expect(send).not.toHaveBeenCalled();
  expect(errorOf(screen.getByLabelText("Name"))).toBe("Please enter your name.");
  expect(errorOf(screen.getByLabelText("Email"))).toBe("Please enter your email address, so I can reply.");
  expect(errorOf(message())).toBe("Please write a message.");
  expect(message().getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement).toBe(screen.getByLabelText("Name"));
});

test("an error goes away once its field is right, and not before", async () => {
  render(<ContactForm send={vi.fn()} />);
  const email = screen.getByLabelText("Email");
  await userEvent.type(email, "asha@");
  await press("Send message");
  expect(errorOf(email)).toBe("Please enter a full email address, like name@example.com.");
  await userEvent.type(email, "example.com");
  expect(errorOf(email)).toBeUndefined();
  expect(email.getAttribute("aria-invalid")).toBeNull();
  expect(errorOf(message())).toBe("Please write a message.");
});

test.each([
  ["name", "   ", "Hello there"],
  ["message", "Asha", "  \n "],
])("a blank %s isn't sent, and filling it in fixes that", async (_, name, text) => {
  const send = vi.fn().mockResolvedValue(undefined);
  render(<ContactForm send={send} />);
  await userEvent.type(screen.getByLabelText("Name"), name);
  await userEvent.type(screen.getByLabelText("Email"), "asha@example.com");
  await userEvent.type(message(), text);
  await press("Send message");
  expect(send).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText("Name"), "Asha");
  await userEvent.type(message(), "Hi");
  await press("Send message");
  expect(send).toHaveBeenCalledTimes(1);
});

test("Try again sends the same message again", async () => {
  const send = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
  await fillAndSend(send);
  await press("Try again");
  expect(send).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain("Thanks, your message is on its way.");
});

test("closing the failed message keeps what was written", async () => {
  await fillAndSend(vi.fn().mockRejectedValue(new Error("offline")));
  await press("Close");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(message().value).toBe("Hello there");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Send message" }));
});
