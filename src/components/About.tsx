import Image from "next/image";
import SubscribeButton from "@/components/SubscribeButton";
import { channelStats, siteLinks } from "@/data/site";

// The road so far. Full class names, so Tailwind finds them.
const steps = [
  { title: "Korepetycje", text: "fizyka jeden na jeden", badge: "bg-marker-yellow", card: "border border-ink/10 bg-surface" },
  {
    title: "YouTube",
    text: `${channelStats.videos} filmów, ${channelStats.subscribers} osób`,
    badge: "bg-marker-coral",
    card: "border border-ink/10 bg-surface",
  },
  // you are here
  { title: "ogarnijfizyke.pl", text: "jesteś tutaj ;)", badge: "bg-brand", card: "border-2 border-ink bg-brand/15 sticker" },
];

// "Cześć, tu Tomek": a polaroid, a short intro and the road from tutoring to this site
export default function About() {
  return (
    // scroll-mt-16: when /#o-mnie scrolls here, stop below the sticky header
    <section id="o-mnie" className="relative isolate scroll-mt-16 overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid mask-[radial-gradient(ellipse_70%_70%_at_25%_50%,black_20%,transparent_75%)]"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-x-20 gap-y-16 px-4 sm:px-6 lg:grid-cols-[23rem_1fr]">
        {/* Tilted polaroid with tape on top and stickers around it */}
        <figure className="relative mx-auto w-full max-w-84 rotate-[-2.5deg]">
          <span
            aria-hidden="true"
            className="absolute -top-4 left-1/2 z-10 h-8 w-32 -translate-x-1/2 rotate-2 rounded-[3px] bg-marker-yellow/75"
          />
          <div className="rounded-lg bg-paper px-3.5 pt-3.5 shadow-[0_40px_70px_-30px_rgb(0_0_0/0.5)] ring-1 ring-ink/5">
            <Image
              src="/images/tomek.jpg"
              alt="Tomek Stolarczyk na tle nocnego Los Angeles"
              width={800}
              height={925}
              sizes="(min-width: 640px) 336px, 90vw" // how wide it shows, so Next picks a small enough file
              className="aspect-4/5 w-full rounded object-cover"
            />
            <figcaption className="pt-2.5 pb-4 text-center font-hand text-[32px] font-bold">
              cześć, to ja, Tomek!
            </figcaption>
          </div>
          <span className="absolute top-16 -left-5 z-10 -rotate-9 rounded-full border-2 border-ink bg-marker-blue px-3 py-1 text-[13px] font-bold sticker">
            IAD na MiNI PW
          </span>
          <span className="absolute -right-5 bottom-28 z-10 rotate-6 rounded-full border-2 border-ink bg-marker-coral px-3 py-1 text-[13px] font-bold sticker">
            {channelStats.subscribers} subów
          </span>
          <span
            aria-hidden="true"
            className="absolute -top-12 -right-2 rotate-10 font-hand text-[44px] font-bold text-[#7c5ce0]"
          >
            E = mc²
          </span>
        </figure>

        <div>
          <p className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wider text-background uppercase">
            O mnie
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.3rem,5.4vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">
            Cześć, tu <span className="font-serif font-semibold tracking-[-0.02em] italic">Tomek.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Studiuję Inżynierię i Analizę Danych na MiNI PW. Fizyki uczyłem najpierw na korepetycjach,
            a potem przeniosłem to na YouTube, żeby każdy mógł przygotować się do matury bez płacenia za
            kurs.
          </p>
          {/* Quote from the channel description, handwritten in blue pen */}
          <p className="mt-6 -rotate-2 font-hand text-[34px] leading-tight font-bold text-pen-blue">
            „i już nie musisz płacić za kursy maturalne ;)”
          </p>

          <ol className="mt-10 grid gap-3 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className={`rounded-2xl p-4 ${step.card}`}>
                <span
                  className={`grid size-9 place-items-center rounded-full border-2 border-ink font-display text-sm font-extrabold ${step.badge}`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 font-bold">{step.title}</p>
                <p className="text-sm text-muted">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap gap-3">
            <SubscribeButton size="lg" />
            <a
              href={siteLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-ink/10 bg-surface px-5 font-semibold transition hover:border-ink/30"
            >
              Instagram @tomekstolarczykk
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
