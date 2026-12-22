import type { ReactNode } from "react";
import Emphasized from "@/components/ui/Emphasized";

type Props = {
  title: string; // *word* is printed in serif italic
  children?: ReactNode; // one or two sentences under the title
  aside?: ReactNode; // a picture on the right, on wide screens
};

// Top of a page: its name in huge letters
export default function PageHeader({ title, children, aside }: Props) {
  return (
    <header className="container-page relative pt-30 pb-12 sm:pt-44 sm:pb-20">
      {aside && <div className="absolute top-10 right-0 -z-10 hidden w-[min(40vw,38rem)] animate-appear lg:block">{aside}</div>}
      <h1 className="headline animate-rise text-[clamp(3.6rem,13vw,11.5rem)]">
        <Emphasized text={title} />
      </h1>
      {children && (
        <div className="mt-7 max-w-[34rem] animate-rise text-xl leading-snug text-pretty text-muted [animation-delay:120ms]">{children}</div>
      )}
    </header>
  );
}
