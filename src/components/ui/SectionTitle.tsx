import type { ReactNode } from "react";
import Emphasized from "@/components/ui/Emphasized";

type Props = {
  title: string; // *word* is printed in serif italic
  children?: ReactNode; // one sentence next to the title
  className?: string;
};

// Big heading of a section. On wide screens the sentence sits on the right,
// on the baseline of the title.
export default function SectionTitle({ title, children, className = "" }: Props) {
  return (
    <div className={`flex flex-col gap-x-16 gap-y-5 lg:flex-row lg:items-end lg:justify-between ${className}`}>
      <h2 className="headline text-[clamp(2.6rem,7vw,5.25rem)]">
        <Emphasized text={title} />
      </h2>
      {children && <p className="max-w-96 text-lg leading-snug text-pretty text-muted lg:pb-2">{children}</p>}
    </div>
  );
}
