import emailjs from "@emailjs/browser";
import { sendMessage } from "./send-message";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("gives up after 15 seconds without an answer", async () => {
  vi.useFakeTimers();
  vi.spyOn(emailjs, "sendForm").mockReturnValue(new Promise(() => {}));
  vi.stubEnv("NODE_ENV", "production");
  const result = expect(sendMessage(document.createElement("form"))).rejects.toThrow("timed out");
  await vi.advanceTimersByTimeAsync(15_000);
  await result;
});

test("sends nothing in development", async () => {
  vi.useFakeTimers();
  const send = vi.spyOn(emailjs, "sendForm");
  vi.stubEnv("NODE_ENV", "development");
  const result = sendMessage(document.createElement("form"));
  await vi.advanceTimersByTimeAsync(1_000);
  await result;
  expect(send).not.toHaveBeenCalled();
});
