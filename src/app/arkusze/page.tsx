import type { Metadata } from "next";
import DoneCount from "@/components/exams/DoneCount";
import ExamRow from "@/components/exams/ExamRow";
import PageHeader from "@/components/ui/PageHeader";
import { exams } from "@/data/exams";
import { examYears } from "@/lib/exams";

export const metadata: Metadata = {
  title: "Arkusze maturalne z fizyki (CKE) z odpowiedziami, 2014-2026",
  description: `Wszystkie arkusze maturalne z fizyki na poziomie rozszerzonym od 2014 roku: ${exams.length} egzaminów CKE z zasadami oceniania, w jednym miejscu.`,
  alternates: { canonical: "/arkusze" },
};

export default function ExamsPage() {
  return (
    <div className="pb-24 sm:pb-36">
      <PageHeader title="Arkusze *CKE.*">
        <p>
          {exams.length} matur z fizyki od 2014 roku, każda z oficjalnymi odpowiedziami. Najpierw rób te z formuły 2023, bo taki arkusz
          dostaniesz w maju.
        </p>
        <p className="mt-6 text-[15px] text-foreground">
          <DoneCount ids={exams.map((exam) => exam.slug)} />
        </p>
      </PageHeader>

      <div className="container-page">
        {examYears.map(({ year, exams: inYear }) => (
          <section key={year} className="grid gap-x-12 border-t border-line-strong lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            {/* sticky: the year stays in view while its sheets scroll past */}
            <h2 className="headline pt-6 text-[clamp(3.4rem,9.5vw,8.5rem)] tabular-nums lg:sticky lg:top-20 lg:self-start lg:pb-6">{year}</h2>
            <ul>
              {inYear.map((exam) => (
                <ExamRow key={exam.slug} exam={exam} />
              ))}
            </ul>
          </section>
        ))}
        <p className="border-t border-line-strong pt-6 text-[15px] text-faint">
          Arkusze i odpowiedzi otwierają się na stronach CKE i arkusze.pl.
        </p>
      </div>
    </div>
  );
}
