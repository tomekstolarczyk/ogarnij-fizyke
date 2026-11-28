// Dashed placeholder for a part of the course that isn't ready yet,
// with the same ink "wkrótce" pill as the cards on the landing page
export default function ComingSoon({ text }: { text: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed border-ink/15 bg-surface/70 px-5 py-6 text-muted">
      <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-background">
        wkrótce
      </span>
      <span>{text}</span>
    </div>
  );
}
