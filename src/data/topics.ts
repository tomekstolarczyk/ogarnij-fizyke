// All physics topics in one place: the topic list, topic pages and the map read
// from here. The rest of a topic is found by its slug:
//   notes       public/notes/<slug>/   just drop the files in, see lib/materials.ts
//   task lists  public/tasks/<slug>/   same
//   3D object   public/artefacts/<slug>.webp, made by art/blender/artefacts/<slug>.py

// Parts of the course, headings in the table of contents
export type Group = "fundamentals" | "complexMotion" | "interactions" | "macroMicro" | "modern";

export const groups: Record<Group, string> = {
  fundamentals: "Fundamenty",
  complexMotion: "Złożone ruchy",
  interactions: "Oddziaływania",
  macroMicro: "Makro i mikro",
  modern: "Fizyka współczesna",
};

// "full" = the whole topic in one long video ("CAŁA KINEMATYKA w 3h")
export type VideoKind = "theory" | "exercise" | "full";

export type Video = {
  title: string; // short, the topic's name is always next to it
  youtubeId: string; // the part after "v=" in a YouTube URL
  kind: VideoKind;
  seconds: number; // length of the film
  published: string; // "2026-12-14", for Google's video results
};

export type Topic = {
  slug: string; // used in the URL: /dzialy/<slug>
  name: string; // shown to the user
  short?: string; // for tight places, when the name is long
  tagline: string; // one line under the 3D object
  // One or two sentences under the topic's title. *word* is printed in serif italic
  description: string;
  group: Group;
  requires: string[]; // slugs of topics to learn first
  videos: Video[]; // in the order of watching; empty = not recorded yet
};

// The ORDER of this array is the course order (module 01, 02, ...).
// Every topic must come after everything it requires; lib/course.ts checks it.
export const topics: Topic[] = [
  {
    slug: "kinematyka",
    name: "Kinematyka",
    tagline: "Gdzie jest, jak szybko jedzie i kiedy się spotkają.",
    description:
      "Jak coś się porusza: gdzie jest, jak szybko jedzie i jak zmienia się jego prędkość. Na razie nie pytamy *dlaczego*, to będzie dynamika.",
    group: "fundamentals",
    requires: [],
    videos: [
      { title: "Droga, przemieszczenie i tor ruchu", youtubeId: "BgpKPEIgl1w", kind: "theory", seconds: 578, published: "2025-11-14" },
      { title: "Ruch jednostajny i jednostajnie zmienny", youtubeId: "s4meApymmtQ", kind: "theory", seconds: 868, published: "2025-11-26" },
      { title: "Hokeista", youtubeId: "nmx9e6CnHWk", kind: "exercise", seconds: 991, published: "2025-11-26" },
      { title: "Samolot", youtubeId: "RC1OYYi0ZlE", kind: "exercise", seconds: 1025, published: "2025-11-27" },
      { title: "Pościg", youtubeId: "RPp1po3lH2M", kind: "exercise", seconds: 658, published: "2025-11-28" },
      { title: "Spadek swobodny i rzut pionowy", youtubeId: "kpsnak2w2CE", kind: "theory", seconds: 849, published: "2025-12-02" },
      { title: "Spadająca kulka", youtubeId: "rC9cmGRD3D8", kind: "exercise", seconds: 780, published: "2025-12-03" },
      { title: "Rzut poziomy", youtubeId: "_1CR7Oc8jpM", kind: "theory", seconds: 1106, published: "2025-12-15" },
      { title: "Dwie kulki", youtubeId: "GUNk_yFQnpY", kind: "exercise", seconds: 1159, published: "2025-12-16" },
      { title: "Wieża obserwacyjna", youtubeId: "kUNOSIuS_O8", kind: "exercise", seconds: 1117, published: "2025-12-18" },
      { title: "Ruch po okręgu", youtubeId: "kEPX0HERKqs", kind: "theory", seconds: 1581, published: "2025-12-20" },
      { title: "Ruch po torze", youtubeId: "1jgJNuaSyac", kind: "exercise", seconds: 1150, published: "2025-12-21" },
      { title: "Cała kinematyka w jednym filmie", youtubeId: "k3cL6KhzuwY", kind: "full", seconds: 10633, published: "2025-12-30" },
    ],
  },
  {
    slug: "dynamika",
    name: "Dynamika",
    tagline: "Dlaczego w ogóle coś rusza z miejsca.",
    description:
      "Dlaczego coś się porusza: siły i zasady dynamiki Newtona, tarcie, opór i pęd.",
    group: "fundamentals",
    requires: ["kinematyka"],
    videos: [
      { title: "Siła i zasady dynamiki Newtona", youtubeId: "ND5Vxk9FrPM", kind: "theory", seconds: 1589, published: "2025-12-31" },
      { title: "Zeszyt na książce", youtubeId: "uRzwc-8qe28", kind: "exercise", seconds: 936, published: "2026-01-02" },
      { title: "Tarcie, siła oporu i siła dośrodkowa", youtubeId: "9JleTN8nrbU", kind: "theory", seconds: 1501, published: "2026-01-03" },
      { title: "Dwa pchane klocki", youtubeId: "Jm1XXt3Nc9g", kind: "exercise", seconds: 1598, published: "2026-01-05" },
      { title: "Równia pochyła", youtubeId: "1C7oP2eAJfA", kind: "exercise", seconds: 1796, published: "2026-01-21" },
      { title: "Pchana i ciągnięta skrzynia", youtubeId: "wGpHZm9qLR8", kind: "exercise", seconds: 1256, published: "2026-01-23" },
      { title: "Kropla deszczu", youtubeId: "VL0ktZrZCaM", kind: "exercise", seconds: 1944, published: "2026-01-31" },
      { title: "Pęd i zasada zachowania pędu", youtubeId: "s9lmFhuYmtE", kind: "theory", seconds: 2244, published: "2026-02-04" },
      { title: "Krótkie działanie siły", youtubeId: "ffps5y-09qY", kind: "exercise", seconds: 1617, published: "2026-02-05" },
      { title: "Cała dynamika w jednym filmie", youtubeId: "3PPtAHlnIWI", kind: "full", seconds: 13885, published: "2026-02-24" },
    ],
  },
  {
    slug: "praca-moc-energia",
    name: "Praca, moc, energia",
    tagline: "Najkrótsza droga do wyniku.",
    description:
      "Praca, moc i energia, zasada zachowania energii i zderzenia. Często *najkrótsza* droga do wyniku.",
    group: "fundamentals",
    requires: ["dynamika"],
    videos: [
      { title: "Zasada zachowania energii", youtubeId: "EDf4JyjbC4I", kind: "theory", seconds: 2485, published: "2026-03-05" },
      { title: "Oddziaływania fundamentalne", youtubeId: "Q66lxOP066s", kind: "theory", seconds: 2529, published: "2026-03-07" },
      { title: "Siły zachowawcze i niezachowawcze", youtubeId: "bGTPPcW4LyM", kind: "theory", seconds: 3575, published: "2026-03-13" },
      { title: "Walec i ciężarek", youtubeId: "02SWAOP_8Lc", kind: "exercise", seconds: 2115, published: "2026-03-16" },
      { title: "Zderzenia", youtubeId: "3ijSipEYeCw", kind: "theory", seconds: 2330, published: "2026-03-18" },
      { title: "Zderzenie dwóch kul", youtubeId: "qmllRemBauk", kind: "exercise", seconds: 2228, published: "2026-03-23" },
      { title: "Cała energia w jednym filmie", youtubeId: "SH3W51qnIFY", kind: "full", seconds: 13966, published: "2026-04-03" },
    ],
  },
  {
    slug: "bryla-sztywna",
    name: "Bryła sztywna",
    tagline: "Dynamika, tylko że się kręci.",
    description:
      "Gdy ciało się obraca: środek masy, moment siły, moment bezwładności, toczenie i *równowaga*.",
    group: "complexMotion",
    requires: ["praca-moc-energia"],
    videos: [
      { title: "Wstęp do bryły sztywnej", youtubeId: "BvBA_7G2T1s", kind: "theory", seconds: 2580, published: "2026-04-24" },
      { title: "Środek masy i ruch postępowy", youtubeId: "BnpMOiugLsY", kind: "theory", seconds: 2299, published: "2026-04-28" },
      { title: "Ruch obrotowy", youtubeId: "vDOPXN2jWik", kind: "theory", seconds: 2901, published: "2026-05-05" },
      { title: "Moment siły i moment bezwładności", youtubeId: "GXY3eATOozk", kind: "theory", seconds: 3105, published: "2026-05-06" },
      { title: "Toczenie i równowaga", youtubeId: "c6eaWBiyx9M", kind: "theory", seconds: 2875, published: "2026-05-14" },
      { title: "Belka na podporach i ciągnięty walec", youtubeId: "sbiPdYHTkFE", kind: "exercise", seconds: 3593, published: "2026-05-18" },
      { title: "Walce na równi i kołowrót", youtubeId: "4cTyG7IOJsE", kind: "exercise", seconds: 4875, published: "2026-05-18" },
    ],
  },
  {
    slug: "drgania",
    name: "Drgania",
    tagline: "Ruch, który zawsze wraca.",
    description:
      "Ruch, który się powtarza: ciężarek na sprężynie, wahadło i ruch *harmoniczny*.",
    group: "complexMotion",
    requires: ["praca-moc-energia"],
    videos: [],
  },
  {
    slug: "grawitacja",
    name: "Grawitacja",
    tagline: "Orbita to spadanie, które nie trafia w Ziemię.",
    description:
      "Prawo powszechnego ciążenia, pole grawitacyjne, orbity, prawa Keplera i prędkości *kosmiczne*.",
    group: "interactions",
    requires: ["praca-moc-energia"],
    videos: [
      { title: "Prawo powszechnego ciążenia", youtubeId: "IyDWXR1slHY", kind: "theory", seconds: 1962, published: "2026-10-22" },
      { title: "Pole centralne a pole jednorodne", youtubeId: "aelCvsW6Uss", kind: "theory", seconds: 1995, published: "2026-11-12" },
      { title: "Energia potencjalna", youtubeId: "5aBu_tRoYMQ", kind: "theory", seconds: 2750, published: "2026-11-14" },
      { title: "I i II prędkość kosmiczna", youtubeId: "015B9Isdw44", kind: "theory", seconds: 3305, published: "2026-11-19" },
      { title: "Trzy ciała w linii i satelita PW-Sat2", youtubeId: "Olh1ZZVOPyw", kind: "exercise", seconds: 3700, published: "2026-11-29" },
      { title: "Prawa Keplera", youtubeId: "XYt42pUj6_M", kind: "theory", seconds: 2731, published: "2026-12-14" },
    ],
  },
  {
    slug: "elektrostatyka",
    name: "Elektrostatyka",
    tagline: "Ładunki, które stoją i już mają na siebie wpływ.",
    description:
      "Ładunki i prawo Coulomba, pole i potencjał elektryczny, *kondensatory*.",
    group: "interactions",
    requires: ["praca-moc-energia"],
    videos: [],
  },
  {
    slug: "magnetyzm",
    name: "Magnetyzm",
    tagline: "Siła, która zawsze działa w bok.",
    description:
      "Pole magnetyczne i to, jak działa na poruszające się ładunki i przewodniki z *prądem*.",
    group: "interactions",
    requires: ["praca-moc-energia"],
    videos: [],
  },
  {
    slug: "indukcja-i-prad-zmienny",
    name: "Indukcja i prąd zmienny",
    short: "Indukcja",
    tagline: "Rusz magnesem, dostaniesz prąd.",
    description:
      "Jak zmienne pole magnetyczne wytwarza prąd: prawo Faradaya, reguła Lenza, *transformator* i prąd przemienny.",
    group: "interactions",
    requires: ["elektrostatyka", "magnetyzm"],
    videos: [],
  },
  {
    slug: "termodynamika",
    name: "Termodynamika",
    tagline: "Miliardy cząsteczek, jedno równanie.",
    description:
      "Ciepło i temperatura, gaz doskonały, przemiany gazowe i zasady *termodynamiki*.",
    group: "macroMicro",
    requires: ["praca-moc-energia"],
    videos: [],
  },
  {
    slug: "hydrostatyka",
    name: "Hydrostatyka",
    tagline: "Dlaczego statek pływa, a kamień nie.",
    description:
      "Ciśnienie w cieczach i gazach, prawo Pascala i siła *wyporu*.",
    group: "macroMicro",
    requires: ["praca-moc-energia"],
    videos: [],
  },
  {
    slug: "prad-staly",
    name: "Prąd stały",
    tagline: "Ile wpływa do węzła, tyle z niego wypływa.",
    description:
      "Napięcie, natężenie i opór, prawa Ohma i Kirchhoffa, *obwody* elektryczne.",
    group: "macroMicro",
    requires: ["praca-moc-energia"],
    videos: [],
  },
  {
    slug: "fale-mechaniczne",
    name: "Fale mechaniczne",
    tagline: "Energia biegnie, woda zostaje.",
    description:
      "Fale na wodzie i dźwięk: długość, częstotliwość, *interferencja* i efekt Dopplera.",
    group: "macroMicro",
    requires: ["praca-moc-energia", "drgania"],
    videos: [],
  },
  {
    slug: "fale-em-i-optyka",
    name: "Fale elektromagnetyczne i optyka",
    short: "Fale EM i optyka",
    tagline: "Światło wybiera najszybszą drogę.",
    description:
      "Światło jako fala: odbicie, załamanie, *soczewki*, interferencja i dyfrakcja.",
    group: "macroMicro",
    requires: ["indukcja-i-prad-zmienny"],
    videos: [],
  },
  {
    slug: "fizyka-atomowa",
    name: "Fizyka atomowa",
    tagline: "Energia tylko w porcjach.",
    description:
      "Budowa atomu, widma, efekt fotoelektryczny i to, że światło jest falą i cząstką *naraz*.",
    group: "modern",
    requires: ["fale-em-i-optyka"],
    videos: [],
  },
  {
    slug: "fizyka-jadrowa",
    name: "Fizyka jądrowa",
    tagline: "Brakująca masa to energia.",
    description:
      "Jądro atomowe, promieniotwórczość, energia wiązania, *rozszczepienie* i synteza.",
    group: "modern",
    requires: ["fizyka-atomowa"],
    videos: [],
  },
  {
    slug: "fizyka-relatywistyczna",
    name: "Fizyka relatywistyczna",
    short: "Relatywistyczna",
    tagline: "Światło zawsze wygrywa.",
    description:
      "Co się dzieje przy prędkościach bliskich prędkości światła i skąd się bierze *E = mc²*.",
    group: "modern",
    requires: ["praca-moc-energia"],
    videos: [],
  },
];
