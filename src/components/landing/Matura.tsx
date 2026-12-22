import { DayDots, DaysLeft } from "@/components/landing/Countdown";
import Button from "@/components/ui/Button";
import { matura } from "@/data/matura";

// How much time is left and where to read about the exam
export default function Matura() {
  return (
    <section className="container-page py-20 sm:py-32">
      <h2 className="headline text-[clamp(4rem,15vw,14rem)] leading-[0.86]">
        <DaysLeft className="block" />
        <span className="accent-serif block pt-[0.08em] text-[0.62em]">do matury.</span>
      </h2>
      <div className="mt-12 grid items-end gap-x-16 gap-y-12 sm:mt-16 lg:grid-cols-[1fr_auto]">
        <DayDots />
        <div className="max-w-sm">
          <p className="text-lg leading-snug text-pretty text-muted">
            Fizyka: {matura.weekday}, {matura.day} {matura.year}, godzina {matura.time}. {matura.durationMinutes} minut i {matura.maxPoints}{" "}
            punktów do zgarnięcia.
          </p>
          <p className="mt-6">
            <Button href="/matura-2027" look="secondary" size="lg">
              Co musisz wiedzieć
            </Button>
          </p>
        </div>
      </div>
    </section>
  );
}
