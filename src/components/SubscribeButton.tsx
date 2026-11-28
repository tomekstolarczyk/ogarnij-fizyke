import { siteLinks } from "@/data/site";

// Two sizes: next to the video (md) and in the "o mnie" section (lg).
// Whole class sets, not pieces glued together, so Tailwind finds them.
const sizes = {
  md: "min-h-11 px-4.5 text-sm font-bold",
  lg: "min-h-12 px-5 font-semibold",
};

// Red "Subskrybuj" pill, like YouTube's own button. The embedded player has
// no subscribe button, so we put this one next to it. Opens the channel in a
// new tab with YouTube's "Subscribe?" confirmation already showing.
export default function SubscribeButton({ size = "md" }: { size?: keyof typeof sizes }) {
  return (
    <a
      href={siteLinks.subscribe}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex shrink-0 items-center gap-2 rounded-full bg-[#ff0033] text-white transition hover:-translate-y-0.5 hover:brightness-110 ${sizes[size]}`}
    >
      {/* Mini YouTube logo turned inside out: white box, red triangle */}
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ffffff" />
        <path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="#ff0033" />
      </svg>
      Subskrybuj
    </a>
  );
}
