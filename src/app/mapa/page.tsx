import type { Metadata } from "next";
import MapStage from "@/components/map/MapStage";

export const metadata: Metadata = {
  title: "Mapa fizyki do matury: co z czego wynika",
  description:
    "Interaktywna mapa 17 działów fizyki do matury. Wybierz dział i zobacz, co trzeba umieć wcześniej i w jakiej kolejności się uczyć.",
  alternates: { canonical: "/mapa" },
};

export default function MapPage() {
  return (
    <div className="relative overflow-x-clip pt-24 pb-32 lg:pt-0 lg:pb-10">
      <div className="px-[clamp(1.25rem,4vw,3rem)] pb-10 lg:absolute lg:top-26 lg:left-[max(3rem,calc(50%-max(45rem,43vw)+3rem))] lg:z-10 lg:p-0">
        <h1 className="headline text-[clamp(3.2rem,5.6vw,6rem)]">
          Mapa <span className="accent-serif">fizyki.</span>
        </h1>
        <p className="mt-4 max-w-[19rem] text-lg leading-snug text-pretty text-muted">
          17 działów i jedna droga. Zaczynasz od kinematyki, reszta wynika.
          <span className="lg:hidden"> Dotknij działu, a zobaczysz, co trzeba umieć przed nim.</span>
        </p>
      </div>
      <MapStage isPage />
    </div>
  );
}
