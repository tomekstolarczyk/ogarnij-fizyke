import Link from "next/link";
import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; className?: string };

// An underlined link that is easy to hit with a thumb. Other sites and PDFs
// open in a new tab, so the course stays where it was.
export default function TextLink({ href, children, className = "" }: Props) {
  const opensAside = href.startsWith("http") || href.endsWith(".pdf");
  return (
    <Link
      href={href}
      target={opensAside ? "_blank" : undefined}
      rel={opensAside ? "noopener noreferrer" : undefined}
      prefetch={opensAside ? false : undefined}
      className={`inline-flex min-h-11 items-center font-medium underline decoration-line-strong decoration-2 underline-offset-6 transition-colors hover:decoration-accent ${className}`}
    >
      {children}
    </Link>
  );
}
