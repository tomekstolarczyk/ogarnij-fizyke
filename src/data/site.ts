// The site's own address: link previews, sitemap and robots.txt need full URLs
export const siteUrl = "https://ogarnijfizyke.pl";

export const siteLinks = {
  youtube: "https://www.youtube.com/@tomekstolarczykk",
  // Same channel, but YouTube opens the "Subscribe?" confirmation right away
  subscribe: "https://www.youtube.com/@tomekstolarczykk?sub_confirmation=1",
  instagram: "https://www.instagram.com/tomekstolarczykk",
  github: "https://github.com/tomekstolarczyk/ogarnij-fizyke",
};

// Where people can send money: big green buttons on /wsparcie. While the list
// is empty, the page says "w drodze". Add a line per portal, for example:
//   { name: "buycoffee.to", href: "https://buycoffee.to/..." },
export const supportLinks: { name: string; href: string }[] = [];

// Numbers from the channel, updated by hand from YouTube (last time: 22 December 2026)
export const channelStats = {
  subscribers: "4 tys.",
  views: "165 tys.",
};

export type NavLink = {
  label: string;
  href: string;
  description: string;
  alsoFor?: string; // another page that belongs under this link
};

// Main navigation, in this order in the header and in the phone menu
export const navLinks: NavLink[] = [
  { label: "Kurs", href: "/dzialy", description: "17 działów po kolei" },
  { label: "Mapa", href: "/mapa", description: "co z czego wynika" },
  { label: "Notatki", href: "/notatki", description: "pisane ręcznie" },
  { label: "Zadania", href: "/zadania", description: "listy i arkusze CKE", alsoFor: "/arkusze" },
  { label: "Matura 2027", href: "/matura-2027", description: "wszystko, co musisz wiedzieć" },
];
