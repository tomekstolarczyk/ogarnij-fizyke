import Link from "next/link";
import SiteMenu from "@/components/SiteMenu";
import SocialIcon from "@/components/SocialIcon";
import { headerLinks, siteLinks } from "@/data/site";
import { topics } from "@/data/topics";
import { topicHref } from "@/lib/course";

export default function Header() {
  return (
    <header className="sticky top-0 z-50">
      {/* Blurred background as a separate layer: backdrop-blur on the header
          itself would trap the menu's fixed full-page dimming inside the
          header's 64px */}
      <div className="absolute inset-0 -z-10 border-b border-ink/8 bg-background/80 backdrop-blur-md" />

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        {/* Logo: the "OG" sticker, the name and the author */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[10px] border-2 border-ink bg-brand font-display text-[15px] font-extrabold tracking-tight text-ink shadow-[2px_2px_0_var(--color-ink)]">
            OG
          </span>
          <span className="leading-none">
            <span className="block font-display text-[17px] font-bold tracking-tight">
              ogarnij fizykę
            </span>
            <span className="mt-1 block text-[11px] font-medium text-muted">Tomek Stolarczyk</span>
          </span>
        </Link>

        {/* Wide screens: the main links right in the header */}
        <nav aria-label="Główne" className="ml-auto hidden items-center gap-1 text-[15px] font-medium md:flex">
          {headerLinks.map((link) =>
            link.href ? (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-full px-3.5 py-2 transition hover:bg-ink/5"
              >
                {link.label}
              </Link>
            ) : (
              <span key={link.label} className="rounded-full px-3.5 py-2 text-muted/70">
                {link.label} <span className="align-super text-[10px] font-semibold">wkrótce</span>
              </span>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 md:ml-2">
          <a
            href={siteLinks.youtube}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube" // icon-only link: screen readers read this
            className="grid size-10 place-items-center rounded-full transition hover:bg-ink/5"
          >
            <SocialIcon name="youtube" className="size-7" />
          </a>
          <Link
            href={topicHref(topics[0])}
            className="hidden min-h-10 items-center gap-1.5 rounded-full bg-ink px-4.5 text-sm font-semibold text-background transition hover:-translate-y-0.5 sm:inline-flex"
          >
            Zacznij kurs <span aria-hidden="true">→</span>
          </Link>
          {/* Phones: everything sits in the menu */}
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}
