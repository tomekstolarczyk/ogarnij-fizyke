import { examGuideUrl, exams, solvedTasks, type Exam, type ExamKind } from "@/data/exams";
import { topics } from "@/data/topics";
import { filmHref } from "@/lib/course";

// "2025-maj" -> "maj 2025". Slugs have no Polish letters, names do.
const months: Record<string, string> = {
  marzec: "marzec",
  styczen: "styczeń",
  kwiecien: "kwiecień",
  maj: "maj",
  czerwiec: "czerwiec",
  lipiec: "lipiec",
  grudzien: "grudzień",
};

export const kindNames: Record<ExamKind, string> = {
  main: "termin główny",
  additional: "termin dodatkowy",
  mock: "próbna CKE",
  sample: "arkusz pokazowy",
};

export function examMonth(exam: Exam): string {
  return months[exam.slug.split("-")[1]];
}

export function examYear(exam: Exam): number {
  return Number(exam.slug.slice(0, 4));
}

// Sheets grouped by year, newest year first (the array is sorted already)
export const examYears: { year: number; exams: Exam[] }[] = [...new Set(exams.map(examYear))].map((year) => ({
  year,
  exams: exams.filter((exam) => examYear(exam) === year),
}));

// Films in the course that solve tasks from this exam
export function solvedFilms(examSlug: string): { task: string; title: string; href: string }[] {
  return solvedTasks
    .filter((solved) => solved.exam === examSlug)
    .flatMap(({ task, youtubeId }) =>
      topics.flatMap((topic) =>
        topic.videos
          .filter((video) => video.youtubeId === youtubeId)
          .map((video) => ({ task, title: video.title, href: filmHref(topic, video) })),
      ),
    );
}

// "CKE, maj 2023, zad. 1" under a film, opening the PDF right on that page
export function tasksInVideo(youtubeId: string): { label: string; href: string }[] {
  return solvedTasks
    .filter((solved) => solved.youtubeId === youtubeId)
    .map(({ exam: slug, task, page }) => {
      const exam = exams.find((item) => item.slug === slug);
      const name = exam ? `${examMonth(exam)} ${examYear(exam)}` : "informator";
      return { label: `CKE, ${name}, zad. ${task}`, href: `${exam?.sheetUrl ?? examGuideUrl}#page=${page}` };
    });
}
