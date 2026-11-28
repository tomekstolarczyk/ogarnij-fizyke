import type { Topic } from "@/data/topics";

type Props = {
  topic: Topic;
  onShowSolution: (youtubeId: string) => void; // opens that video in the player
};

// "Zadania" panel: CKE exam tasks in the order Tomek recommends solving them
export default function TopicExercises({ topic, onShowSolution }: Props) {
  if (topic.exercises.length === 0) {
    return (
      <div className="grid place-items-center rounded-3xl border-2 border-dashed border-ink/15 bg-surface/70 px-6 py-16 text-center">
        <span
          aria-hidden="true"
          className="grid size-16 place-items-center rounded-2xl border-2 border-ink bg-marker-blue text-3xl sticker"
        >
          🎯
        </span>
        <p className="mt-5 font-display text-2xl font-bold tracking-tight">Lista zadań z arkuszy CKE</p>
        <p className="mt-2 max-w-md text-muted">
          Układam zadania maturalne do tego działu, od najłatwiejszych do najtrudniejszych. Każde z
          rozwiązaniem na filmie.
        </p>
        <span className="mt-6 rounded-full bg-ink px-3 py-1 text-xs font-bold text-background">wkrótce</span>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 max-w-2xl text-muted">
        Rób po kolei: zadania są ułożone od łatwiejszych do trudniejszych. Najpierw spróbuj sam,
        dopiero potem zajrzyj do rozwiązania.
      </p>
      <ol className="flex flex-col gap-2">
        {topic.exercises.map((exercise, index) => {
          // A const copy: TypeScript then knows it's a string (not undefined)
          // inside the onClick arrow function below
          const solutionId = exercise.solutionVideoId;
          return (
            <li
              key={exercise.title}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-surface px-4 py-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border-2 border-ink bg-marker-blue font-display text-sm font-extrabold">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 font-semibold">{exercise.title}</span>
              <span className="flex gap-4 text-sm font-bold">
                <a
                  href={exercise.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pen-blue hover:underline"
                >
                  arkusz CKE ↗
                </a>
                {solutionId && (
                  <button
                    type="button"
                    onClick={() => onShowSolution(solutionId)}
                    className="text-pen-red hover:underline"
                  >
                    ▶ rozwiązanie na filmie
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
