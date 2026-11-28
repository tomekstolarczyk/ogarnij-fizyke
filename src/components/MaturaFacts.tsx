import { matura } from "@/data/matura";

// The key numbers of the exam as tiles on the blackboard
const facts = [
  { value: `${matura.durationMinutes} min`, label: "jeden arkusz, poziom rozszerzony" },
  { value: `${matura.maxPoints} pkt`, label: "ok. 80% za zadania otwarte" },
  { value: matura.tasks, label: "zadań, często w wiązkach" },
  { value: matura.results, label: "wyniki" },
];

// Used on the landing page and at the top of /matura-2027
export default function MaturaFacts() {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {facts.map((fact) => (
        // dt (the label) shows under the value: flex-col-reverse
        <div key={fact.label} className="flex flex-col-reverse rounded-2xl bg-board-2 p-5 ring-1 ring-white/8">
          <dt className="mt-1.5 text-sm leading-snug text-chalk/65">{fact.label}</dt>
          <dd className="font-display text-3xl font-extrabold sm:text-4xl">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
