import Link from "next/link";
import type { ComponentProps } from "react";

const looks = {
  // The one green thing on the screen, so there should be only one per view
  primary: "bg-accent text-ink hover:bg-foreground",
  secondary: "border border-line-strong text-foreground hover:border-foreground",
  dark: "bg-ink text-foreground hover:bg-board", // on a light surface
};

const sizes = {
  md: "min-h-11 px-5 text-[15px]",
  lg: "min-h-13 px-7 text-base",
};

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  look?: keyof typeof looks;
  size?: keyof typeof sizes;
};

export function buttonClass(look: keyof typeof looks = "primary", size: keyof typeof sizes = "md") {
  return `inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors active:scale-[0.98] ${looks[look]} ${sizes[size]}`;
}

// A link that looks like a button. Other sites open in a new tab.
export default function Button({ href, look, size, className = "", ...rest }: Props) {
  const isExternal = href.startsWith("http");
  return (
    <Link
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={`${buttonClass(look, size)} ${className}`}
      {...rest}
    />
  );
}
