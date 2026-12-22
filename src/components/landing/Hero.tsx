import Lamp from "@/components/landing/Lamp";
import BigWordmark from "@/components/layout/BigWordmark";
import Button from "@/components/ui/Button";
import { matura } from "@/data/matura";
import { topics } from "@/data/topics";

// First screen: the name in huge letters, lit from behind by its own full stop
export default function Hero() {
  return (
    <Lamp className="flex min-h-[max(100svh,36rem)] flex-col">
      <div className="container-page pointer-events-none relative z-10 mt-auto pb-10 sm:pb-14">
        <h1>
          <span className="sr-only">Ogarnij fizykę: darmowy kurs fizyki do matury {matura.year}</span>
          <BigWordmark layout="line" className="hidden md:block" />
          <BigWordmark layout="stack" className="md:hidden" />
        </h1>
        <div className="pointer-events-auto mt-14 flex flex-col justify-between gap-x-12 gap-y-8 lg:mt-20 lg:flex-row lg:items-end">
          <p className="max-w-[40rem] animate-rise text-[clamp(1.3rem,2.2vw,1.75rem)] leading-[1.3] tracking-[-0.015em] text-pretty [animation-delay:250ms]">
            Cały kurs do matury {matura.year}, od zera i <span className="accent-serif text-[1.08em]">za darmo.</span>{" "}
            <span className="text-muted">
              {topics.length} działów ułożonych po kolei. Ty tylko siadasz i oglądasz.
            </span>
          </p>
          <div className="flex animate-rise flex-wrap gap-3 [animation-delay:400ms]">
            <Button href="/dzialy/kinematyka" size="lg">
              Zacznij kurs
            </Button>
            <Button href="/mapa" look="secondary" size="lg">
              Zobacz mapę
            </Button>
          </div>
        </div>
      </div>
    </Lamp>
  );
}
