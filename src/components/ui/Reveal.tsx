"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number; // ms, to let neighbours come in one after another
};

// Slides its content in the first time it is scrolled into view. Only for
// things below the first screen: until the script runs, the content is hidden
// (globals.css shows it anyway if the script never comes).
export default function Reveal({ children, className, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // IntersectionObserver: the browser calls us when the element enters the
    // screen, so we don't have to check its position on every scroll event
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" }, // wait until it is a bit above the bottom edge
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={isShown ? "shown" : "hidden"}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
      className={className}
    >
      {children}
    </div>
  );
}
