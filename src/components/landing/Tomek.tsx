import Image from "next/image";
import Collision from "@/components/landing/Collision";
import Reveal from "@/components/ui/Reveal";
import { channelStats, siteLinks } from "@/data/site";

const facts = [
  { number: channelStats.views, text: "wyświetleń darmowych lekcji na YouTubie" },
  { number: "87%", text: "średni wynik moich uczniów na maturze rozszerzonej w 2025" },
  { number: "1. miejsce", text: "mojego ucznia w mazowieckim konkursie z fizyki" },
];

const link = "font-medium text-foreground underline decoration-line-strong decoration-2 underline-offset-6 transition-colors hover:decoration-accent";

// "Cześć, tu Tomek." : who teaches here, and what he does at CERN
export default function Tomek() {
  return (
    <section id="tomek" className="scroll-mt-20 overflow-x-clip py-20 sm:py-32">
      <div className="container-page grid items-end gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,30rem)_1fr]">
        <Reveal>
          {/* Black and white, with the night sky fading out into the page */}
          <Image
            src="/images/tomek.jpg"
            alt="Tomek Stolarczyk nocą, za nim światła Los Angeles"
            width={800}
            height={925}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="w-full rounded-b-[28px] mask-[linear-gradient(transparent,black_34%)] contrast-[1.08] grayscale transition-[filter] duration-700 hover:grayscale-0"
          />
        </Reveal>
        <div>
          <h2 className="headline text-[clamp(3.4rem,9.4vw,9rem)]">
            Cześć, tu <span className="accent-serif">Tomek.</span>
          </h2>
          <p className="mt-8 max-w-[38rem] text-xl leading-normal text-pretty text-muted">
            Studiuję Inżynierię i Analizę Danych na MiNI PW. Fizyki uczę od 2023 roku: najpierw na korkach, a teraz na{" "}
            <a href={siteLinks.youtube} target="_blank" rel="noopener noreferrer" className={link}>
              YouTubie
            </a>
            , żeby nikt nie musiał płacić za kurs do matury.
          </p>
          <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.number} className="flex flex-col border-t border-line-strong pt-5">
                <dt className="order-2 mt-2 text-[15px] leading-snug text-pretty text-muted">{fact.text}</dt>
                <dd className="headline text-[clamp(2.2rem,3.2vw,3rem)] whitespace-nowrap">{fact.number}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="container-page mt-20 grid items-center gap-x-16 gap-y-6 sm:mt-32 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h3 className="headline text-[clamp(2.6rem,6.4vw,5.6rem)]">
            Po godzinach <span className="accent-serif">CERN.</span>
          </h3>
          <p className="mt-7 max-w-[34rem] text-xl leading-normal text-pretty text-muted">
            Od listopada 2026 jestem w kolaboracji ALICE przy Wielkim Zderzaczu Hadronów, w grupie z Wydziału Fizyki PW. Zaczynam od par
            protonów, które wylatują ze zderzenia prawie razem. Na obrazku to te dwa zielone ślady.
          </p>
          <p className="mt-5 text-[15px] text-faint">Kliknij w detektor, żeby zderzyć jeszcze raz.</p>
        </div>
        <Collision className="mx-auto w-full max-w-[44rem] max-lg:-mx-4 max-lg:w-[calc(100%+2rem)]" />
      </div>
    </section>
  );
}
