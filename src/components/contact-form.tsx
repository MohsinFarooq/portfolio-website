"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { FaCircleExclamation } from "react-icons/fa6";
import { profile } from "@/content/profile";
import { bringIntoView } from "@/lib/bring-into-view";
import { sendMessage } from "@/lib/send-message";
import { buttonLook } from "./button-link";
import Toast, { toastButton } from "./toast";

type Field = HTMLInputElement | HTMLTextAreaElement;
type Errors = Record<string, string | undefined>;

const look = (error?: string) =>
  `mt-1.5 block min-h-[54px] w-full rounded-xl border bg-raised px-4 py-[13px] text-[17px] font-normal text-text focus-visible:outline-2 focus-visible:-outline-offset-1 ${error ? "border-error focus-visible:outline-error" : "border-field focus-visible:border-main focus-visible:outline-main"}`;

const missing: Record<string, string> = {
  user_name: "Please enter your name.",
  user_email: "Please enter your email address, so I can reply.",
  message: "Please write a message.",
};

function problem(field: Field) {
  if (!field.value.trim()) return missing[field.name];
  if (field.validity.typeMismatch) return "Please enter a full email address, like name@example.com.";
}

function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="mt-2 flex gap-2 font-normal leading-[1.4] text-error">
      <FaCircleExclamation size={16} aria-hidden className="mt-[3px] flex-none" />
      {error}
    </p>
  );
}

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
  const [errors, setErrors] = useState<Errors>({});
  const busy = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const online = useSyncExternalStore(watchConnection, () => navigator.onLine, () => true);
  const email = (
    <a href={`mailto:${profile.email}`} className="text-main underline underline-offset-4 hover:text-warm">
      {profile.email}
    </a>
  );

  // Until this script runs, the browser's own checks still guard the form.
  useEffect(() => {
    form.current!.noValidate = true;
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !online) return;
    const form = event.currentTarget;
    const wrong = [...form.querySelectorAll<Field>("input, textarea")].filter(problem);
    // Drawn at once, because errors that appear mid-scroll would stop the scroll in Safari.
    flushSync(() => {
      setErrors(Object.fromEntries(wrong.map((field) => [field.name, problem(field)])));
      setState("idle");
    });
    if (wrong.length) {
      // Safari doesn't scroll to a field that gets the focus this way.
      wrong[0].focus({ preventScroll: true });
      bringIntoView(wrong[0].parentElement, "nearest");
      return;
    }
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

  /** Rechecks a field that has an error, so the error goes as soon as it is fixed. */
  function recheck(event: FormEvent<HTMLFormElement>) {
    const field = event.target as Field;
    if (errors[field.name]) setErrors({ ...errors, [field.name]: problem(field) });
  }

  // The message's own buttons go away with it, so hand the focus back.
  const close = () => {
    button.current?.focus({ preventScroll: true });
    setState("idle");
  };
  const again = () => {
    button.current?.focus({ preventScroll: true });
    form.current?.requestSubmit();
  };

  const field = (name: string) => ({
    id: name,
    name,
    required: true,
    className: look(errors[name]),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form ref={form} onSubmit={submit} onInput={recheck} className="flex min-w-0 flex-[1.1_1_320px] flex-col gap-5 text-base font-medium">
      <div className="flex flex-wrap gap-5">
        <div className="min-w-0 flex-[1_1_200px] scroll-my-12">
          <label htmlFor="user_name">Name</label>
          <input {...field("user_name")} autoComplete="name" />
          <FieldError name="user_name" error={errors.user_name} />
        </div>
        <div className="min-w-0 flex-[1_1_200px] scroll-my-12">
          <label htmlFor="user_email">Email</label>
          <input {...field("user_email")} type="email" autoComplete="email" />
          <FieldError name="user_email" error={errors.user_email} />
        </div>
      </div>
      <div className="scroll-my-12">
        <label htmlFor="message">Message</label>
        <textarea {...field("message")} rows={8} className={`${look(errors.message)} resize-y`} />
        <FieldError name="message" error={errors.message} />
      </div>
      <button ref={button} type="submit" disabled={!online} aria-disabled={state === "sending"} className={`${buttonLook(true)} min-h-[54px] self-start !px-7 disabled:cursor-not-allowed disabled:opacity-60`}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      {!online && <p className="font-normal text-quiet">You’re offline, so the form can’t send right now. You can reach me at {email} once you’re connected.</p>}
      {state === "failed" && (
        <Toast
          failed
          title="Your message couldn’t be sent."
          onClose={close}
          action={
            <button type="button" onClick={again} disabled={!online} className={`${toastButton} disabled:opacity-60`}>
              Try again
            </button>
          }
        >
          It’s still in the form. Please try again, or email me at {email}.
        </Toast>
      )}
      {state === "sent" && (
        <Toast title="Thanks, your message is on its way." onClose={close}>
          I’ll reply by email.
        </Toast>
      )}
    </form>
  );
}
