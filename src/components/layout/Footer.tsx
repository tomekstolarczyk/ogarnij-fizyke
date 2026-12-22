import Link from "next/link";
import BigWordmark from "@/components/layout/BigWordmark";
import { siteLinks } from "@/data/site";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Kurs",
    links: [
      { label: "17 działów", href: "/dzialy" },
      { label: "Mapa fizyki", href: "/mapa" },
      { label: "Notatki", href: "/notatki" },
      { label: "Zadania", href: "/zadania" },
      { label: "Arkusze CKE", href: "/arkusze" },
      { label: "Matura 2027", href: "/matura-2027" },
    ],
  },
  {
    title: "Tomek",
    links: [
      { label: "O mnie", href: "/#tomek" },
      { label: "YouTube", href: siteLinks.youtube },
      { label: "Instagram", href: siteLinks.instagram },
    ],
  },
  {
    title: "Projekt",
    links: [
      { label: "Wesprzyj", href: "/wsparcie" },
      { label: "Kod na GitHubie", href: siteLinks.github },
    ],
  },
];

const slogans = ["za darmo", "wiedzy", "na mnie"];

// The blackboard at the bottom of every page: links and the huge wordmark
export default function Footer() {
  return (
    <footer className="overflow-hidden bg-board">
      <div className="container-page pt-16 pb-10 sm:pt-20">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-x-20">
          <p className="col-span-2 max-w-72 text-lg leading-snug text-pretty text-foreground/75 sm:col-span-1">
            Darmowy kurs fizyki do matury. Filmy, notatki i zadania, dział po dziale.
          </p>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="pb-2 text-sm text-foreground/50">{column.title}</p>
              {column.links.map((link) => {
                const isExternal = link.href.startsWith("http");
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="flex min-h-10 items-center font-medium transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          ))}
        </div>

        {/* The name across the whole width, like a signature on the board */}
        <BigWordmark layout="line" className="mt-20 sm:mt-28" />

        <div className="mt-12 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-line pt-6 text-sm text-foreground/60">
          <span>© 2026 Tomek Stolarczyk</span>
          <span>
            {slogans.map((slogan, index) => (
              <span key={slogan}>
                {index > 0 && " · "}
                <span className="text-accent">100%</span> {slogan}
              </span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
