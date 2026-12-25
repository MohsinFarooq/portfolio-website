import type { ReactNode } from "react";
import { FaCircleCheck, FaCircleExclamation, FaXmark } from "react-icons/fa6";
import { buttonLook } from "./button-link";

/** Flies in at the top of a phone or the bottom corner of a larger screen, and stays until it is closed. */
export default function Toast({ failed, title, children, action, onClose }: { failed?: boolean; title: string; children: ReactNode; action?: ReactNode; onClose(): void }) {
  const Sign = failed ? FaCircleExclamation : FaCircleCheck;
  return (
    <div className="fixed inset-x-4 top-[max(16px,env(safe-area-inset-top))] z-[55] animate-drop rounded-2xl border border-field bg-raised p-4 pl-5 text-base font-normal shadow-[0_18px_50px_rgb(0_0_0/.55)] motion-reduce:animate-none sm:bottom-6 sm:left-auto sm:right-6 sm:top-auto sm:w-[420px] sm:animate-rise">
      <div className="flex items-start gap-3.5">
        <Sign size={22} aria-hidden className={`mt-[11px] flex-none ${failed ? "text-error" : "text-main"}`} />
        <div role={failed ? "alert" : "status"} className="min-w-0 flex-1 pt-2">
          <strong className="block text-[18px] font-semibold leading-[1.5]">{title}</strong>{" "}
          <span className="mt-0.5 block text-quiet">{children}</span>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="grid h-11 w-11 flex-none place-items-center rounded-xl text-quiet transition-colors hover:text-main">
          <FaXmark size={20} aria-hidden />
        </button>
      </div>
      {action && <div className="mt-3.5 pl-9">{action}</div>}
    </div>
  );
}

export const toastButton = `${buttonLook()} !min-h-11 !bg-ink`;
