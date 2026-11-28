// The site's own address: link previews, sitemap and robots.txt need full URLs
export const siteUrl = "https://ogarnijfizyke.pl";

// External links used across the site (header, footer)
export const siteLinks = {
  youtube: "https://www.youtube.com/@tomekstolarczykk",
  // Same channel, but YouTube opens the "Subscribe?" confirmation right away
  subscribe: "https://www.youtube.com/@tomekstolarczykk?sub_confirmation=1",
  instagram: "https://www.instagram.com/tomekstolarczykk",
  github: "https://github.com/tomekstolarczyk/ogarnij-fizyke",
};

// Channel numbers shown on the landing page; update by hand from YouTube Studio
export const channelStats = {
  subscribers: "3,71 tys.",
  videos: 45,
  hours: "10+ h", // theory and exercises together, roughly
};

export type MenuItem = {
  label: string;
  description: string;
  href?: string; // no href = page not ready yet, shown as "wkrótce"
};

// Links in the header on wide screens (on phones the menu below takes over)
export const headerLinks: { label: string; href?: string }[] = [
  { label: "Cała fizyka", href: "/dzialy" },
  { label: "Matura 2027", href: "/matura-2027" },
  { label: "O mnie", href: "/#o-mnie" },
  { label: "Notatki" },
];

// Menu entries on phones, in display order (numbers 01, 02... come from the order)
export const menuItems: MenuItem[] = [
  {
    label: "O mnie",
    description: "Kim jestem i skąd ten kanał",
    href: "/#o-mnie",
  },
  {
    label: "Co muszę wiedzieć do matury 2027?",
    description: "Zasady, informatory CKE, karta wzorów",
    href: "/matura-2027",
  },
  {
    label: "Cała fizyka",
    description: "Kurs dział po dziale, jako spis treści albo mapa",
    href: "/dzialy",
  },
  { label: "Notatki i wzory", description: "Notatki do pobrania jako PDF" },
  { label: "Kontakt", description: "Mail i Instagram" },
  { label: "Chcesz mnie wesprzeć?", description: "Kliknij tutaj ☕" },
];
