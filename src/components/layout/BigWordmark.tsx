import { wordmarkLayouts } from "@/data/wordmark";

type Props = {
  layout: keyof typeof wordmarkLayouts;
  className?: string;
};

// The huge "ogarnij fizykę." of the hero and the footer. An SVG, so it always
// fills exactly the width it is given. Pages name it in words next to it.
export default function BigWordmark({ layout, className = "" }: Props) {
  const { viewBox, words, dot } = wordmarkLayouts[layout];
  return (
    <svg
      viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
      aria-hidden="true"
      data-layout={layout}
      className={`w-full overflow-visible ${className}`}
    >
      <g fill="currentColor">
        {words.map((word) => (
          <path key={word.path.length} d={word.path} transform={`translate(${word.x} ${word.y})`} />
        ))}
      </g>
      <circle cx={dot.x} cy={dot.y} r={dot.radius} className="fill-accent" />
    </svg>
  );
}
