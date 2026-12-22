"use client";

import Link from "next/link";
import { useRef } from "react";
import { navLinks, siteLinks } from "@/data/site";

const small = [
  { label: "O mnie", href: "/#tomek" },
  { label: "Wesprzyj", href: "/wsparcie" },
  { label: "YouTube", href: siteLinks.youtube },
  { label: "Instagram", href: siteLinks.instagram },
];

// Full-screen menu on phones. <dialog> with showModal() is the browser's own
// modal: it traps the keyboard focus, closes on Escape and covers everything,
// so we don't have to write any of that.
export default function PhoneMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="-mr-3 flex size-12 items-center justify-center"
        aria-label="Otwórz menu"
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
          <path d="M3 9h18M3 16h18" />
        </svg>
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-background text-foreground transition-[opacity,display] transition-discrete duration-300 not-open:opacity-0 open:flex open:flex-col starting:open:opacity-0"
      >
        <div className="container-page flex h-18 shrink-0 items-center justify-end">
          <button type="button" onClick={close} className="-mr-3 flex size-12 items-center justify-center" aria-label="Zamknij menu">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <nav aria-label="Menu" className="container-page flex flex-1 flex-col justify-between overflow-y-auto pb-10">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link href={link.href} onClick={close} className="flex items-baseline justify-between gap-4 py-4">
                  <span className="headline text-[clamp(2.4rem,12vw,3.6rem)]">{link.label}</span>
                  <span className="max-w-32 text-right text-sm leading-tight text-faint">{link.description}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-1">
            {small.map((link) => (
              <li key={link.label}>
                <Link href={link.href} onClick={close} className="flex min-h-11 items-center font-medium text-muted">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </div>
  );
}
