import emailjs from "@emailjs/browser";

const LIMIT = 15_000;

/** Sends the contact form through EmailJS. Rejects if it fails or takes too long. */
export async function sendMessage(form: HTMLFormElement): Promise<void> {
  if (process.env.NODE_ENV === "development") {
    await new Promise((done) => setTimeout(done, 1_000));
    return;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooSlow = new Promise<never>((_, fail) => {
    timer = setTimeout(() => fail(new Error("Sending timed out")), LIMIT);
  });
  try {
    await Promise.race([
      emailjs.sendForm(
        process.env.NEXT_PUBLIC_EMAIL_JS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAIL_JS_TEMPLATE_ID!,
        form,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
      ),
      tooSlow,
    ]);
  } finally {
    clearTimeout(timer);
  }
}
