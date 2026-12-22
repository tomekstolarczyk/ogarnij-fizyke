import type { MapNode } from "@/components/map/PhysicsMap";
import Button from "@/components/ui/Button";

type Props = {
  node: MapNode | null;
  names: Record<string, string>; // slug -> short name
  onClose: () => void;
};

// What the map says about the topic you point at. On wide screens it has its
// own corner of the map, on phones it slides up from the bottom.
export default function MapPanel({ node, names, onClose }: Props) {
  return (
    <div
      // aria-live: a screen reader reads the new text by itself
      aria-live="polite"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-surface px-5 pt-5 pb-7 transition-transform duration-500 lg:absolute lg:inset-x-auto lg:right-12 lg:bottom-8 lg:z-0 lg:w-[27%] lg:translate-y-0 lg:border-0 lg:bg-transparent lg:p-0 ${
        node ? "" : "translate-y-full"
      }`}
    >
      {node ? (
        <>
          <p className="headline text-[clamp(1.8rem,2.6vw,2.6rem)]">{node.label}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            {node.route.length === 0 ? (
              "Od tego działu zaczynasz."
            ) : (
              <>
                Najpierw ogarnij: <span className="text-foreground">{node.route.map((slug) => names[slug]).join(", ")}.</span>
              </>
            )}
          </p>
          <p className="mt-2 text-[15px] text-faint">{node.isRecorded ? node.meta : "Filmy w drodze."}</p>
          <div className="mt-5 flex gap-3 lg:hidden">
            <Button href={`/dzialy/${node.slug}`}>Otwórz dział</Button>
            <button type="button" onClick={onClose} className="min-h-11 px-3 text-[15px] font-medium text-muted">
              Zamknij
            </button>
          </div>
        </>
      ) : (
        <p className="hidden text-lg leading-snug text-pretty text-muted lg:block">
          Najedź na dział, a zapali się droga, która do niego prowadzi.
        </p>
      )}
    </div>
  );
}
