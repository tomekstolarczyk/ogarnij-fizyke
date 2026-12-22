import type { ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import { slugify, textOf } from "@/lib/slug";

// How each Markdown element looks on the page. Markdown has no styles of its
// own, so we swap every tag for our own version.
const components: Components = {
  // "# Title" at the top of the file; the page shows it already
  h1: () => null,
  // id: a #link can point at the section (the table of contents does)
  h2: ({ children }) => (
    <h2 id={slugify(textOf(children))} className="headline mt-20 mb-6 text-foreground scroll-mt-28 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.02]">
      {children}
    </h2>
  ),
  h3: ({ children }) => <h3 className="mt-9 mb-2 text-xl font-semibold text-foreground tracking-[-0.015em]">{children}</h3>,
  p: ({ children }) => <p className="my-5">{children}</p>,
  ul: ({ children }) => <ul className="my-5 list-disc space-y-2.5 pl-5 marker:text-faint">{children}</ul>,
  ol: ({ children }) => <ol className="my-5 list-decimal space-y-2.5 pl-6 marker:text-faint marker:tabular-nums">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  a: ({ href, children }) => {
    const isExternal = href?.startsWith("http");
    return (
      <a
        href={href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="font-medium text-foreground underline decoration-line-strong decoration-2 underline-offset-4 transition-colors hover:decoration-accent"
      >
        {children}
      </a>
    );
  },
  // The one thought to remember, in big letters
  blockquote: ({ children }) => (
    <blockquote className="my-10 border-l-2 border-accent pl-6 text-[1.2rem] leading-normal text-foreground sm:pl-8 sm:text-[1.35rem] [&>p]:my-0">
      {children}
    </blockquote>
  ),
};

// Long text written in Markdown. Rendered at build time, so the reader
// downloads no JavaScript for it.
export default function Prose({ markdown }: { markdown: string }): ReactNode {
  return (
    // ~65 characters per line
    <div className="max-w-[42rem] text-lg leading-[1.7] text-foreground/80 [&>*:first-child]:mt-0">
      <Markdown components={components}>{markdown}</Markdown>
    </div>
  );
}
