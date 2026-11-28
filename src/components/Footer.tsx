import Link from "next/link";
import { siteLinks } from "@/data/site";

type FooterLink = { label: string; href?: string }; // no href = "wkrótce"

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Kurs",
    links: [
      { label: "Cała fizyka", href: "/dzialy" },
      { label: "Mapa", href: "/mapa" },
      { label: "Matura 2027", href: "/matura-2027" },
    ],
  },
  {
    title: "Tomek",
    links: [
      { label: "O mnie", href: "/#o-mnie" },
      { label: "YouTube", href: siteLinks.youtube },
      { label: "Instagram", href: siteLinks.instagram },
    ],
  },
  {
    title: "Projekt",
    links: [{ label: "GitHub", href: siteLinks.github }, { label: "Wesprzyj ☕ (wkrótce)" }],
  },
];

const slogans = ["za darmo", "wiedzy", "na mnie"];

// The "blackboard" at the bottom of every page: links and a huge wordmark
export default function Footer() {
  return (
    <footer className="overflow-hidden bg-board text-chalk">
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-10 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-16">
          <div className="max-w-xs">
            <span className="grid size-11 place-items-center rounded-xl border-2 border-chalk bg-brand font-display text-lg font-extrabold text-ink">
              OG
            </span>
            <p className="mt-4 text-chalk/70">
              Darmowy kurs fizyki do matury: filmy, książka, notatki i zadania z arkuszy CKE.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="space-y-2.5 text-[15px]">
              <p className="text-xs font-bold tracking-wider text-chalk/50 uppercase">{column.title}</p>
              {column.links.map((link) => {
                if (!link.href) {
                  return (
                    <span key={link.label} className="block text-chalk/45">
                      {link.label}
                    </span>
                  );
                }
                const isExternal = link.href.startsWith("http");
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="block transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          ))}
        </div>

        {/* The name across the whole width, like a signature on the board.
            16.6vw: the word fills a phone screen; 13rem caps it on desktop */}
        <p
          aria-hidden="true"
          className="mt-20 font-display text-[clamp(3.2rem,16.6vw,13rem)] leading-[0.8] font-extrabold tracking-[-0.055em] whitespace-nowrap text-chalk/95"
        >
          ogarnij fizykę
        </p>

        <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-sm text-chalk/55">
          <span>© 2026 Tomek Stolarczyk</span>
          <span>
            {slogans.map((slogan, index) => (
              <span key={slogan}>
                {index > 0 && " · "}
                <span className="text-brand">100%</span> {slogan}
              </span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
