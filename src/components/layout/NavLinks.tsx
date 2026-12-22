"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { navLinks } from "@/data/site";

// Links of the header. A client component, because only the browser knows
// which page is open; that one gets a green dot.
export default function NavLinks() {
  // Suspense: on pages with [slug] the address isn't known while Next builds
  // the shared shell, so there the links are first drawn without the dot
  return (
    <Suspense fallback={<Links pathname="" />}>
      <LinksWithCurrent />
    </Suspense>
  );
}

function LinksWithCurrent() {
  return <Links pathname={usePathname()} />;
}

function Links({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Główna nawigacja" className="flex items-center">
      {navLinks.map((link) => {
        const isCurrent = pathname === link.href || pathname.startsWith(`${link.href}/`) || pathname === link.alsoFor;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isCurrent ? "page" : undefined}
            className={`relative flex min-h-11 items-center px-3.5 text-[15px] font-medium transition-colors hover:text-foreground ${
              isCurrent ? "text-foreground" : "text-muted"
            }`}
          >
            {link.label}
            {isCurrent && (
              <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
