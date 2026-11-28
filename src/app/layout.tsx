import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Caveat,
  Inter,
  Playfair_Display,
} from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { siteUrl } from "@/data/site";
import "./globals.css";

// Body text
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "greek"],
});

// Headings. opsz = optical size: big headlines get the tighter shapes the
// font has for large sizes, small text keeps the more open ones
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

// Serif accents ("do matury.", book chapter titles): the font of the YouTube
// thumbnails, so the site and the channel look like one brand
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
});

// Handwritten notes, like the marker writing on the thumbnails
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  // Base for relative URLs in metadata, e.g. the link preview image
  metadataBase: new URL(siteUrl),
  title: "Ogarnij Fizykę",
  description: "Darmowy kurs fizyki do matury: filmy, notatki i zadania.",
  openGraph: {
    siteName: "Ogarnij Fizykę",
    locale: "pl_PL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

// Color of the browser's address bar on phones: the cream of the page
export const viewport: Viewport = {
  themeColor: "#faf6ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      // smooth scroll for in-page links (/#o-mnie); Next turns it off for page changes
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${bricolage.variable} ${playfair.variable} ${caveat.variable} scheme-light motion-safe:scroll-smooth`}
    >
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground antialiased">
        <Header />
        {/* flex-1: main takes all free space, so the footer stays at the bottom.
            overflow-x-clip: tilted stickers near the edge can't cause sideways
            scrolling on phones (clip, unlike hidden, keeps sticky elements working) */}
        <main className="flex-1 overflow-x-clip">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
