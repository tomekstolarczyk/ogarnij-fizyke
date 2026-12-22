import type { TaskList } from "@/lib/materials";

const link = "flex min-h-11 items-center text-[15px] font-medium underline decoration-line-strong decoration-2 underline-offset-6 transition-colors hover:decoration-accent";

// Task lists of one topic, each a PDF to solve and maybe one with the answers
export default function TaskLists({ lists }: { lists: TaskList[] }) {
  return (
    <ul className="border-b border-line">
      {lists.map((list) => (
        <li key={list.href} className="flex flex-wrap items-center justify-between gap-x-10 gap-y-2 border-t border-line py-6 sm:py-8">
          <h3 className="headline text-[clamp(1.9rem,4vw,3rem)]">{list.title}</h3>
          <p className="flex gap-8">
            <a href={list.href} target="_blank" className={link}>
              Otwórz PDF
            </a>
            {list.answersHref && (
              <a href={list.answersHref} target="_blank" className={link}>
                Odpowiedzi
              </a>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
