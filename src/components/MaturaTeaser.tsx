import Link from "next/link";
import MaturaCountdown from "@/components/MaturaCountdown";
import MaturaFacts from "@/components/MaturaFacts";
import { formulaSheetUrl, matura } from "@/data/matura";

// The "blackboard" on the landing page: days to the exam, the key facts and
// the way into the matura guide
export default function MaturaTeaser() {
  return (
    <section id="matura" className="relative isolate scroll-mt-16 overflow-hidden bg-board text-chalk">
      {/* Chalk dust: a faint grid of dots, plus a green glow in the corner */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] bg-size-[22px_22px]"
      />
      <div aria-hidden="true" className="absolute -top-40 -right-40 -z-10 size-136 rounded-full bg-brand/10 blur-3xl" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <p className="inline-flex rounded-full bg-chalk px-3 py-1 text-xs font-bold tracking-wider text-ink uppercase">
          Matura z fizyki {matura.year}
        </p>

        <div className="mt-8">
          <MaturaCountdown variant="big">
            <p className="mt-3 text-chalk/70">
              {matura.weekday}, {matura.day} {matura.year} · godz. {matura.time} · tylko poziom rozszerzony
            </p>
            <p className="mt-4 -rotate-2 font-hand text-[32px] leading-none font-bold text-marker-yellow">
              spokojnie, zdążysz ;)
            </p>
          </MaturaCountdown>
        </div>

        <div className="mt-16">
          <MaturaFacts />
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/matura-2027"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-chalk px-7 text-[17px] font-bold text-ink transition hover:-translate-y-0.5"
          >
            Wszystko, co musisz wiedzieć <span aria-hidden="true">→</span>
          </Link>
          <a
            href={formulaSheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-7 text-[17px] font-semibold ring-1 ring-chalk/25 transition hover:ring-chalk/60"
          >
            Karta wzorów CKE (PDF) <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
