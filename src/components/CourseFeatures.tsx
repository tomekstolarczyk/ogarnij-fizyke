import Link from "next/link";
import CourseMiniMap from "@/components/CourseMiniMap";
import Formula from "@/components/Formula";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { channelStats } from "@/data/site";
import { topics } from "@/data/topics";
import { coverVideo, getTopic, isRecorded } from "@/lib/course";

// Three thumbnails fanned out like cards: back left, back right, front
const [fanLeft, fanRight, fanFront] = ["grawitacja", "praca-moc-energia", "bryla-sztywna"].map(
  (slug) => coverVideo(getTopic(slug)),
);

// Numbers under the films, Lignum-style: big value, small caption
const stats = [
  { value: String(channelStats.videos), label: "filmów na kanale" },
  { value: channelStats.hours, label: "teorii i zadań" },
  { value: `${topics.filter(isRecorded).length} z ${topics.length}`, label: "działów nagranych" },
  { value: "0 zł", label: "i tak zostanie", highlight: true },
];

// Sample rows of the exercises tile: real CKE tasks solved in the kinematics videos
const sampleExercises = [
  { title: "Hokeista", source: "Matura 2020 czerwiec · zad. 1", done: true },
  { title: "Samolot", source: "Matura 2020 lipiec · zad. 1", done: true },
  { title: "Pościg", source: "Matura 2023 maj · zad. 1", done: false, next: true },
  { title: "Dwie kulki", source: "Matura 2021 maj · zad. 1", done: false },
];

// "wkrótce" disappears by itself once the first notes or exercises are in topics.ts
const notesReady = topics.some((topic) => topic.notes.length > 0);
const exercisesReady = topics.some((topic) => topic.exercises.length > 0);

const tile = "relative overflow-hidden rounded-[28px] border border-ink/8 bg-surface p-6 lift sm:p-8";

// Sticker icon, title and an optional "wkrótce" pill at the top of each tile.
// Full class names in `color`, so Tailwind finds them.
function tileHeader(emoji: string, title: string, color: string, soon = false) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={`grid size-11 shrink-0 place-items-center rounded-[14px] border-2 border-ink text-xl sticker ${color}`}
      >
        {emoji}
      </span>
      <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">{title}</h3>
      {soon && (
        <span className="ml-auto rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-background">
          wkrótce
        </span>
      )}
    </div>
  );
}

// "W każdym dziale": the four tabs of a topic page as a bento grid, plus the map
export default function CourseFeatures() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="max-w-3xl">
        <p className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wider text-background uppercase">
          W każdym dziale
        </p>
        <h2 className="mt-4 font-display text-[clamp(2.3rem,5.4vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">
          Oglądasz, czytasz,{" "}
          <span className="font-serif font-semibold tracking-[-0.02em] italic">rozwiązujesz.</span>
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          Każdy dział ma filmy, rozdział książki, odręczne notatki ze wzorami i listę zadań z
          prawdziwych matur. Ty wybierasz, jak się uczysz. Kolejność masz podaną.
        </p>
      </div>

      {/* 5 columns on desktop: films 3 + book 2, then notes 2 + exercises 3 */}
      <div className="mt-12 grid gap-5 lg:grid-cols-5">
        {/* Films */}
        <article className={`flex flex-col lg:col-span-3 ${tile}`}>
          {tileHeader("🎬", "Filmy", "bg-marker-coral")}
          <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-muted">
            Teoria i zadania maturalne krok po kroku. Każdy dział to playlista, a „następna lekcja”
            jest zawsze pod ręką.
          </p>
          <div className="relative mt-8 h-44 sm:h-64 lg:h-72">
            {fanLeft && (
              <div className="absolute top-6 left-[3%] aspect-video w-1/2 -rotate-8 overflow-hidden rounded-xl shadow-lg ring-1 ring-ink/10">
                <YouTubeThumbnail youtubeId={fanLeft.youtubeId} quality="hq" sizes="(min-width: 1024px) 330px, 45vw" />
              </div>
            )}
            {fanRight && (
              <div className="absolute top-6 right-[3%] aspect-video w-1/2 rotate-7 overflow-hidden rounded-xl shadow-lg ring-1 ring-ink/10">
                <YouTubeThumbnail youtubeId={fanRight.youtubeId} quality="hq" sizes="(min-width: 1024px) 330px, 45vw" />
              </div>
            )}
            {fanFront && (
              <div className="absolute top-0 left-1/2 aspect-video w-[56%] -translate-x-1/2 overflow-hidden rounded-xl shadow-[0_24px_40px_-16px_rgb(0_0_0/0.55)] ring-1 ring-ink/10">
                <YouTubeThumbnail youtubeId={fanFront.youtubeId} sizes="(min-width: 1024px) 370px, 52vw" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-10 w-14 place-items-center rounded-xl bg-[#ff0033]">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-white">
                      <path d="M8 5.5v13l10.5-6.5z" />
                    </svg>
                  </span>
                </span>
              </div>
            )}
          </div>
          <dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-5 border-t border-dashed border-ink/15 pt-6 sm:grid-cols-4">
            {stats.map((stat) => (
              // dt (the label) goes visually under the value: flex-col-reverse
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="text-sm text-muted">{stat.label}</dt>
                <dd
                  className={`font-display text-3xl font-extrabold tracking-tight ${stat.highlight ? "text-accent" : ""}`}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </article>

        {/* Book */}
        <article className={`flex flex-col lg:col-span-2 ${tile}`}>
          {tileHeader("📖", "Książka", "bg-marker-purple")}
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
            Cała teoria opisana po ludzku: z intuicją, rysunkami i wzorami.
          </p>
          <div className="mt-6 flex flex-1 flex-col rounded-2xl border border-border bg-paper p-5">
            <p className="text-[11px] font-bold tracking-wider text-muted uppercase">Rozdział 01 · Kinematyka</p>
            <h4 className="mt-1 font-display text-lg leading-tight font-bold">Ruch jednostajnie przyspieszony</h4>
            <div className="text-[15px]">
              <Formula tex="s(t) = v_0 t + \frac{a t^2}{2}" display />
            </div>
            {/* v(t) graph: the area under the line is the distance, a rectangle
                (below the dashed line) plus a triangle (above it) */}
            <svg
              viewBox="0 0 230 140"
              role="img"
              aria-label="Wykres prędkości od czasu: droga to pole trapezu pod wykresem"
              className="mx-auto w-full max-w-76"
            >
              <path d="M28 120 V60 L176 24 V120 Z" className="fill-marker-yellow/55" />
              <path d="M28 60 H176 M176 24 V120" strokeDasharray="3 4" strokeWidth={1.2} className="stroke-ink/35" />
              <path d="M28 60 L176 24" strokeWidth={2.6} strokeLinecap="round" className="stroke-pen-blue" />
              <path
                d="M28 124 V10 M24 16 L28 8 L32 16 M24 120 H214 M206 116 L215 120 L206 124"
                fill="none"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-ink"
              />
              <text x={12} y={14} fontSize={12} fontStyle="italic" className="fill-ink font-sans">v</text>
              <text x={208} y={136} fontSize={12} fontStyle="italic" className="fill-ink font-sans">t</text>
              <text x={8} y={64} fontSize={11} fontStyle="italic" className="fill-ink font-sans">v₀</text>
              <text x={66} y={96} fontSize={22} fontWeight={700} className="fill-pen-red font-hand">
                pole = droga!
              </text>
            </svg>
            <div className="relative mt-4 -rotate-1 rounded-md bg-marker-yellow/85 p-3.5 pt-4 text-[13.5px] leading-snug shadow-[0_10px_20px_-12px_rgb(0_0_0/0.45)]">
              <span aria-hidden="true" className="absolute -top-2.5 left-6 h-4 w-12 -rotate-6 bg-white/70" />
              <b>Intuicja:</b> droga to pole pod wykresem <Formula tex="v(t)" />. Prostokąt plus trójkąt i
              nie trzeba niczego wkuwać.
            </div>
          </div>
        </article>

        {/* Notes */}
        <article className={`flex flex-col lg:col-span-2 ${tile}`}>
          {tileHeader("✍️", "Notatki i wzory", "bg-marker-yellow", !notesReady)}
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
            Odręczne notatki z każdego działu i karta wzorów z omówieniem. Do pobrania jako PDF.
          </p>
          {/* A page of lined paper: lines every 28px, text on the same 28px rhythm */}
          <div className="relative mx-auto mt-8 w-[92%] rotate-2 rounded-sm bg-paper bg-[repeating-linear-gradient(transparent_0_27px,rgb(51_84_209/0.16)_27px_28px)] bg-position-[0_12px] px-5 pt-5 pb-4 shadow-[0_16px_30px_-16px_rgb(0_0_0/0.4)] ring-1 ring-ink/5 lg:my-auto">
            <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 bg-marker-yellow/70" />
            <p className="font-hand text-[27px] leading-7 font-bold text-pen-blue underline decoration-pen-red decoration-2 underline-offset-4">
              Rzut poziomy
            </p>
            <p className="font-hand text-[23px] leading-7 text-pen-blue">x(t) = v₀ · t</p>
            <p className="font-hand text-[23px] leading-7 text-pen-blue">y(t) = ½ g t²</p>
            <p className="font-hand text-[23px] leading-7 font-bold text-pen-red">zasięg: z = v₀ √(2h/g) !!</p>
            <svg
              aria-hidden="true"
              viewBox="0 0 80 60"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              className="absolute right-4 bottom-8 w-16 text-pen-blue"
            >
              <path d="M4 8 H22 C40 8 56 22 66 52" />
              <path d="M60 46 L66 53 L69 44" />
            </svg>
          </div>
        </article>

        {/* Exercises */}
        <article className={`lg:col-span-3 ${tile}`}>
          {tileHeader("🎯", "Zadania", "bg-marker-blue", !exercisesReady)}
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
            Zadania z prawdziwych matur CKE, od łatwych do trudnych. Odhaczasz zrobione, a rozwiązanie
            jest na filmie.
          </p>
          <ul className="mt-6 space-y-2">
            {sampleExercises.map((exercise) => (
              <li
                key={exercise.title}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                  exercise.next
                    ? "border-2 border-ink bg-surface sticker"
                    : exercise.done
                      ? "border border-border bg-background/60"
                      : "border border-border"
                }`}
              >
                {exercise.done ? (
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border-2 border-ink bg-brand text-xs font-black">
                    ✓
                  </span>
                ) : (
                  <span
                    className={`size-6 shrink-0 rounded-md border-2 ${exercise.next ? "border-ink" : "border-ink/40"}`}
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[14px] leading-tight font-semibold ${
                      exercise.done ? "text-muted line-through decoration-ink/30" : ""
                    }`}
                  >
                    {exercise.title}
                  </span>
                  <span className="text-xs text-muted">{exercise.source}</span>
                </span>
                {exercise.next && (
                  <span className="text-xs font-bold whitespace-nowrap text-pen-red">▶ rozwiązanie</span>
                )}
              </li>
            ))}
          </ul>
        </article>

        {/* Map */}
        <article className={`grid items-center gap-8 lg:col-span-5 lg:grid-cols-[19rem_1fr] ${tile}`}>
          <div>
            {tileHeader("🗺️", "Mapa fizyki", "bg-brand")}
            <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
              Fizyka to nie lista działów, tylko sieć. Na mapie widzisz, co trzeba umieć wcześniej i
              dokąd to prowadzi.
            </p>
            <Link
              href="/mapa"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-5 text-[15px] font-bold transition hover:bg-ink hover:text-background"
            >
              Otwórz mapę <span aria-hidden="true">→</span>
            </Link>
          </div>
          <CourseMiniMap />
        </article>
      </div>
    </section>
  );
}
