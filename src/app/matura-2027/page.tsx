import type { Metadata } from "next";
import BookChapter from "@/components/BookChapter";
import ComingSoon from "@/components/ComingSoon";
import FinalCta from "@/components/FinalCta";
import MaturaCountdown from "@/components/MaturaCountdown";
import MaturaFacts from "@/components/MaturaFacts";
import SectionHeading from "@/components/SectionHeading";
import TableOfContents from "@/components/TableOfContents";
import { ckeLinks, matura } from "@/data/matura";
import { getPageContent } from "@/lib/content";
import { sectionsOf } from "@/lib/slug";

// Title and description worded like what people type into Google
export const metadata: Metadata = {
  title: `Matura z fizyki ${matura.year}: wszystko, co musisz wiedzieć · Ogarnij Fizykę`,
  description: `Kiedy jest matura z fizyki ${matura.year}, jak wygląda arkusz, za co są punkty, jaki kalkulator, karta wzorów, arkusze CKE i jak się przygotować.`,
};

// "Co musisz wiedzieć do matury": the matura guide, meant to be found on
// Google and to send people on to the course. The long text comes from
// Markdown (same renderer as the book); this file adds the parts that need
// code: the countdown, the fact tiles, the table of contents and the links.
export default function MaturaPage() {
  const guide = getPageContent("matura-2027");
  // Sections of the guide, plus the two sections this file adds at the end
  const sections = [
    ...sectionsOf(guide),
    { id: "cke", title: "Oficjalne materiały CKE" },
    { id: "planer", title: "Planer nauki" },
  ];

  return (
    <>
      {/* The blackboard: what the page is about, days left and the key facts */}
      <section className="relative isolate overflow-hidden bg-board text-chalk">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] bg-size-[22px_22px]"
        />
        <div aria-hidden="true" className="absolute -top-40 -right-40 -z-10 size-136 rounded-full bg-brand/10 blur-3xl" />

        <div className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20">
          <p className="inline-flex rounded-full bg-chalk px-3 py-1 text-xs font-bold tracking-wider text-ink uppercase">
            Przewodnik · matura {matura.year}
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.3rem,6vw,4.4rem)] leading-none font-extrabold tracking-[-0.04em]">
            Matura z fizyki {matura.year}:{" "}
            <span className="font-serif font-semibold tracking-[-0.02em] italic">wszystko, co musisz wiedzieć</span>
          </h1>
          <div className="mt-12">
            <MaturaCountdown variant="big">
              <p className="mt-3 text-chalk/70">
                {matura.weekday}, {matura.day} {matura.year} · godz. {matura.time}
              </p>
              <p className="mt-4 -rotate-2 font-hand text-[32px] leading-none font-bold text-marker-yellow">
                spokojnie, zdążysz ;)
              </p>
            </MaturaCountdown>
          </div>
          <div className="mt-14">
            <MaturaFacts />
          </div>
        </div>
      </section>

      {/* The guide, laid out like documentation: text on the left, "Na tej
          stronie" on the right (on phones it folds into a <details> on top) */}
      <div className="mx-auto grid w-full max-w-6xl gap-x-16 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0">
          {/* <details>: the browser's own fold-out box, no JavaScript */}
          <details className="mb-10 rounded-2xl border border-ink/10 bg-surface p-3 lg:hidden">
            <summary className="cursor-pointer list-none px-2 py-1 font-bold [&::-webkit-details-marker]:hidden">
              Na tej stronie <span aria-hidden="true">↓</span>
            </summary>
            <div className="mt-2">
              <TableOfContents sections={sections} />
            </div>
          </details>

          <SectionHeading label="przewodnik" title="Matura z fizyki krok po kroku" />
          <BookChapter markdown={guide} />

          <section className="mt-16">
            <SectionHeading id="cke" label="CKE" title="Oficjalne materiały CKE" />
            <ul className="grid gap-4 sm:grid-cols-2">
              {ckeLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col gap-1.5 rounded-2xl border border-ink/10 bg-surface p-5 lift transition hover:-translate-y-0.5 hover:border-ink/30"
                  >
                    <span className="font-bold group-hover:text-accent">
                      {link.title} <span aria-hidden="true">↗</span>
                    </span>
                    <span className="text-sm leading-snug text-muted">{link.description}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-16">
            <SectionHeading id="planer" label="plan" title="Planer nauki" />
            <ComingSoon text="Ile czasu na który dział, żeby spokojnie zdążyć przed majem." />
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="px-2 pb-2 text-xs font-bold tracking-wider text-muted uppercase">Na tej stronie</p>
            <TableOfContents sections={sections} />
          </div>
        </aside>
      </div>

      {/* The point of the page: send people from Google on to the course */}
      <FinalCta />
    </>
  );
}
