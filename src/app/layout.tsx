import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Playfair_Display } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { siteUrl } from "@/data/site";
import "./globals.css";

// Body text
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
});

// Headings. opsz = optical size: big headlines get the tighter shapes the
// font has for large sizes, small text keeps the more open ones
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

// Serif accents ("Cześć, tu Tomek."): the font of the YouTube thumbnails, so
// the site and the channel look like one brand. Only italic is ever used.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
  style: "italic",
});

export const metadata: Metadata = {
  // Base for relative URLs in metadata, e.g. the link preview image
  metadataBase: new URL(siteUrl),
  // Pages set only their own part: "Dynamika" becomes "Dynamika | Ogarnij Fizykę"
  title: {
    default: "Ogarnij Fizykę: darmowy kurs do matury z fizyki",
    template: "%s | Ogarnij Fizykę",
  },
  description:
    "Cały kurs fizyki do matury 2027 za darmo: filmy, notatki i zadania, ułożone dział po dziale.",
  openGraph: {
    siteName: "Ogarnij Fizykę",
    locale: "pl_PL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

// Colour of the browser's address bar on phones
export const viewport: Viewport = {
  themeColor: "#070908",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      // smooth scroll for in-page links (/#tomek); Next turns it off for page changes
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${bricolage.variable} ${playfair.variable} motion-safe:scroll-smooth`}
    >
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground antialiased">
        <a
          href="#tresc"
          className="fixed top-3 left-3 z-100 -translate-y-20 rounded-full bg-accent px-5 py-3 font-semibold text-ink focus:translate-y-0"
        >
          Przejdź do treści
        </a>
        <Header />
        {/* flex-1: main takes all free space, so the footer stays at the bottom */}
        <main id="tresc" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
