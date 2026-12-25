"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { profile } from "@/content/profile";
import { sendMessage } from "@/lib/send-message";
import { buttonLook } from "./button-link";

const field =
  "mt-1.5 block min-h-[54px] w-full rounded-xl border border-field bg-raised px-4 py-[13px] text-[17px] font-normal text-text";

function watchConnection(changed: () => void) {
  addEventListener("online", changed);
  addEventListener("offline", changed);
  return () => {
    removeEventListener("online", changed);
    removeEventListener("offline", changed);
  };
}

export default function ContactForm({ send = sendMessage }: { send?: (form: HTMLFormElement) => Promise<void> }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const busy = useRef(false);
  const online = useSyncExternalStore(watchConnection, () => navigator.onLine, () => true);
  const email = (
    <a href={`mailto:${profile.email}`} className="text-main underline underline-offset-4 hover:text-warm">
      {profile.email}
    </a>
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !online) return;
    const form = event.currentTarget;
    busy.current = true;
    setState("sending");
    try {
      await send(form);
      form.reset();
      setState("sent");
    } catch {
      setState("failed");
    } finally {
      busy.current = false;
    }
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-[1.1_1_320px] flex-col gap-5 text-base font-medium">
      <div className="flex flex-wrap gap-5">
        <label className="flex-[1_1_200px]">
          Name
          <input name="user_name" autoComplete="name" required className={field} />
        </label>
        <label className="flex-[1_1_200px]">
          Email
          <input type="email" name="user_email" autoComplete="email" required className={field} />
        </label>
      </div>
      <label>
        Message
        <textarea name="message" rows={8} required className={`${field} resize-y`} />
      </label>
      <button type="submit" disabled={!online} aria-disabled={state === "sending"} className={`${buttonLook(true)} min-h-[54px] self-start !px-7 disabled:cursor-not-allowed disabled:opacity-60`}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      {!online && <p className="font-normal text-quiet">You’re offline, so the form can’t send right now. You can reach me at {email} once you’re connected.</p>}
      {state === "failed" && (
        <p role="alert" className="font-normal text-warm">
          Your message couldn’t be sent. Please try again, or email me at {email}.
        </p>
      )}
      {state === "sent" && (
        <p role="status" className="font-normal text-main">
          Thanks, your message is on its way. I’ll reply by email.
        </p>
      )}
    </form>
  );
}
