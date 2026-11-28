type Props = {
  id?: string; // optional anchor for in-page links, e.g. #cke
  label: string; // small black pill above the title
  title: string;
};

// Section title in the landing page style: an ink pill, big title below.
// scroll-mt-24: when an #anchor link jumps here, stop below the sticky header.
export default function SectionHeading({ id, label, title }: Props) {
  return (
    <div id={id} className="mb-8 scroll-mt-24">
      <p className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold tracking-wider text-background uppercase">
        {label}
      </p>
      <h2 className="mt-3 font-display text-[clamp(1.75rem,4vw,2.6rem)] leading-[1.02] font-extrabold tracking-[-0.035em]">
        {title}
      </h2>
    </div>
  );
}
