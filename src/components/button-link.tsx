import type { ComponentProps, ReactNode } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border px-[22px] text-base font-semibold no-underline transition-colors";
const primaryLook = "border-main bg-main text-ink hover:border-warm hover:bg-warm";
const quietLook = "border-line bg-raised text-text hover:border-main hover:text-main";

export const buttonLook = (primary = false) => `${base} ${primary ? primaryLook : quietLook}`;

export default function ButtonLink({ primary, icon, children, className = "", ...rest }: ComponentProps<"a"> & { primary?: boolean; icon?: ReactNode }) {
  return (
    <a {...rest} className={`${buttonLook(primary)} ${className}`}>
      {icon}
      {children}
    </a>
  );
}
