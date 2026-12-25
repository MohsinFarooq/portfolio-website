"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonLook } from "./button-link";
import Logo from "./logo";
import Socials from "./socials";

const links = [
  { href: "/project", label: "Projects" },
  { href: "/stack", label: "Stack" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const current = (href: string) => (path === href ? "page" : undefined);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    const wide = window.matchMedia?.("(min-width: 1061px)");
    root.dataset.menu = "open";
    behind.forEach((el) => (el.inert = true));
    addEventListener("keydown", onKey);
    wide?.addEventListener("change", close);
    return () => {
      delete root.dataset.menu;
      behind.forEach((el) => (el.inert = false));
      removeEventListener("keydown", onKey);
      wide?.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header>
      <div className="gutter pointer-events-none relative z-50 flex items-center justify-between gap-5 pb-[22px] pt-[max(22px,env(safe-area-inset-top))]">
        <Link href="/" aria-label="Mohsin Farooq, home" aria-current={current("/")} onClick={() => setOpen(false)} className="pointer-events-auto block rounded-[13px]">
          <Logo />
        </Link>
        <nav aria-label="Main" className="pointer-events-auto hidden items-center gap-1 nav:flex">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
              className="inline-flex min-h-11 items-center rounded-[10px] px-4 text-base font-medium transition-colors hover:text-main aria-[current=page]:bg-raised aria-[current=page]:text-main"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="pointer-events-auto hidden items-center gap-2 nav:flex">
          <Socials />
        </div>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className={`${buttonLook()} pointer-events-auto w-12 !px-0 nav:hidden`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>
      </div>
      {open && (
        <nav aria-label="Menu" className="gutter fixed inset-x-0 top-0 z-40 flex h-dvh flex-col overflow-y-auto overscroll-contain bg-ink pb-8 pt-[calc(max(22px,env(safe-area-inset-top))+78px)] nav:hidden">
          {[{ href: "/", label: "Home" }, ...links].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
              onClick={() => setOpen(false)}
              className="py-3 text-[32px] font-semibold leading-[1.05] tracking-[-0.035em] aria-[current=page]:text-main"
            >
              {label}
            </Link>
          ))}
          <div className="mt-[22px] flex flex-wrap gap-2.5">
            <Socials labels />
          </div>
        </nav>
      )}
    </header>
  );
}
