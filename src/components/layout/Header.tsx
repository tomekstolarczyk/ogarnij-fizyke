import Link from "next/link";
import NavLinks from "@/components/layout/NavLinks";
import PhoneMenu from "@/components/layout/PhoneMenu";
import Wordmark from "@/components/layout/Wordmark";
import Button from "@/components/ui/Button";

// Stays on top while you scroll. The strip behind it is solid under the links
// and fades out below them, so big headings never mix with the menu. At the
// very top of a page it is off (globals.css): pictures run under the header.
export default function Header() {
  return (
    <header
      // Its own name in page transitions: the header stays still while pages change
      style={{ viewTransitionName: "site-header" }}
      data-site-header
      className="sticky top-0 z-50 -mb-18 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-26 before:bg-linear-to-b before:from-background before:from-65% before:to-transparent"
    >
      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Link href="/" aria-label="Ogarnij Fizykę, strona główna" className="text-[22px] leading-none">
          <Wordmark />
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          <NavLinks />
          <Button href="/dzialy/kinematyka" className="ml-4">
            Zacznij kurs
          </Button>
        </div>
        <PhoneMenu />
      </div>
    </header>
  );
}
