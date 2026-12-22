import Artefact from "@/components/artefacts/Artefact";
import Button from "@/components/ui/Button";
import Light from "@/components/ui/Light";
import { siteLinks } from "@/data/site";

export type PartId = "filmy" | "notatki" | "zadania";

const cards: Record<PartId, { title: string; text: string; link?: { label: string; href: string } }> = {
  filmy: {
    title: "Filmy",
    text: "Nagrywam dział po dziale. Zasubskrybuj, a YouTube da Ci znać, kiedy wleci ten.",
    link: { label: "Subskrybuj", href: siteLinks.subscribe },
  },
  notatki: {
    title: "Notatki",
    text: "Pisane ręcznie, od zera. Będą tu jako skany i jako PDF do druku.",
  },
  zadania: {
    title: "Lista zadań",
    text: "Na razie masz oficjalne arkusze CKE z ostatnich lat, z odpowiedziami.",
    link: { label: "Arkusze CKE", href: "/arkusze" },
  },
};

// What a topic doesn't have yet, one card per part. A card disappears by
// itself when its films, notes or task lists are added. The ids are the same
// as those of the finished sections, so links like #notatki always work.
export default function InTheMaking({ parts }: { parts: PartId[] }) {
  if (parts.length === 0) return null;
  const columns = { 1: "", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3" }[parts.length];

  return (
    <div className={`grid gap-4 sm:gap-5 ${columns}`}>
      {parts.map((part) => {
        const { title, text, link } = cards[part];
        return (
          <section
            key={part}
            id={part}
            className="group relative isolate flex min-h-[26rem] scroll-mt-36 flex-col overflow-hidden rounded-[28px] border border-line p-6 sm:min-h-[30rem] sm:p-8"
          >
            <p className="flex items-center gap-2.5 text-[15px] text-muted">
              <Light isOn={false} />w drodze
            </p>
            <h2 className="headline mt-4 text-[clamp(2.4rem,5vw,3.75rem)]">{title}</h2>
            <Artefact
              name={part}
              sizes="(min-width: 1024px) 480px, 90vw"
              motion="still"
              isShared={false}
              className="absolute right-0 bottom-0 -z-10 w-[min(100%,30rem)] translate-x-[14%] translate-y-[8%] transition-transform duration-700 group-hover:translate-y-[4%]"
            />
            <p className="mt-auto max-w-72 text-lg leading-snug text-pretty text-foreground/85">{text}</p>
            {link && (
              <p className="mt-5">
                <Button href={link.href} look="secondary">
                  {link.label}
                </Button>
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
