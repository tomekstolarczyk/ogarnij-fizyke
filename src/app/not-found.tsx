import type { Metadata } from "next";
import Button from "@/components/ui/Button";

export const metadata: Metadata = { title: "Nie ma takiej strony" };

// 404: the studio with the light off. Only the green dot still glows.
export default function NotFound() {
  return (
    <section className="container-page relative flex min-h-svh flex-col justify-end overflow-hidden pt-24 pb-16 sm:pb-24">
      <p
        aria-hidden="true"
        className="headline pointer-events-none absolute inset-x-0 top-[12svh] text-center text-[clamp(11rem,42vw,44rem)] leading-[0.8] text-foreground/5 select-none"
      >
        404
        <span className="ml-[0.04em] inline-block size-[0.13em] animate-flicker rounded-full bg-accent shadow-[0_0_0.5em_0.04em_var(--color-accent)]" />
      </p>
      <h1 className="headline relative text-[clamp(3.4rem,11vw,10rem)]">
        Zgasło <span className="accent-serif">światło.</span>
      </h1>
      <p className="relative mt-6 max-w-[30rem] text-xl leading-snug text-pretty text-muted">
        Takiej strony tu nie ma. Pewnie zmieniła adres albo wkradła się literówka.
      </p>
      <div className="relative mt-9 flex flex-wrap gap-3">
        <Button href="/" size="lg">
          Wróć na start
        </Button>
        <Button href="/dzialy" look="secondary" size="lg">
          Zobacz działy
        </Button>
      </div>
    </section>
  );
}
