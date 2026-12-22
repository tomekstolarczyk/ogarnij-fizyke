import Button from "@/components/ui/Button";

// Last words before the footer
export default function Closing() {
  return (
    <section className="container-page py-24 text-center sm:py-40">
      <h2 className="headline text-[clamp(3rem,9.4vw,9rem)]">
        Nie musisz <span className="accent-serif">nic</span> kupować.
      </h2>
      <p className="mx-auto mt-8 max-w-[32rem] text-xl leading-normal text-pretty text-muted">
        Filmy, notatki i zadania są za darmo. Otwierasz pierwszy dział i lecisz.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button href="/dzialy/kinematyka" size="lg">
          Zacznij od kinematyki
        </Button>
        <Button href="/wsparcie" look="secondary" size="lg">
          Wesprzyj kurs
        </Button>
      </div>
    </section>
  );
}
