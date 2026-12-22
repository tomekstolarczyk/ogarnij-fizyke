import DoneButton from "@/components/ui/DoneButton";
import TextLink from "@/components/ui/TextLink";
import type { Exam } from "@/data/exams";
import { examMonth, examYear, kindNames, solvedFilms } from "@/lib/exams";

// One exam: the sheet, the official answers and the tasks solved on film
export default function ExamRow({ exam }: { exam: Exam }) {
  const films = solvedFilms(exam.slug);
  return (
    <li className="grid items-start gap-x-8 gap-y-1 border-t border-line py-5 first:border-t-0 max-sm:grid-cols-[1fr_auto] sm:grid-cols-[minmax(0,1fr)_auto_6.5rem] sm:py-6">
      <div className="max-sm:col-span-2">
        <h3 className="text-2xl leading-snug font-semibold tracking-[-0.02em]">{examMonth(exam)}</h3>
        <p className="mt-0.5 text-[15px] text-faint">
          {kindNames[exam.kind]}, formuła {exam.formula}
        </p>
        {films.length > 0 && (
          <p className="mt-1 flex flex-wrap items-center gap-x-4 text-[15px] text-muted">
            Na filmie:
            {films.map((film) => (
              <TextLink key={film.href} href={film.href}>
                zad. {film.task}, {film.title}
              </TextLink>
            ))}
          </p>
        )}
      </div>
      <p className="flex gap-7 text-[15px]">
        <TextLink href={exam.sheetUrl}>Arkusz</TextLink>
        <TextLink href={exam.answersUrl}>Odpowiedzi</TextLink>
      </p>
      <DoneButton id={exam.slug} label={`Arkusz ${examMonth(exam)} ${examYear(exam)}`} doneText="Zrobiony" />
    </li>
  );
}
