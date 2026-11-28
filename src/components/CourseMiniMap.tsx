import { Fragment } from "react";
import { groups, topics } from "@/data/topics";
import { getTopic, isRecorded } from "@/lib/course";

// Hand-placed preview of the physics map: a real prerequisite chain and its
// first branches. Box positions are in SVG units (the viewBox below).
const NODE_HEIGHT = 36;
const nodes = [
  { slug: "kinematyka", x: 20, y: 90, width: 117 },
  { slug: "dynamika", x: 170, y: 90, width: 117 },
  { slug: "praca-moc-energia", x: 320, y: 90, width: 150 },
  { slug: "bryla-sztywna", x: 540, y: 12, width: 130 },
  { slug: "grawitacja", x: 540, y: 64, width: 130 },
  { slug: "drgania", x: 540, y: 116, width: 130 },
  { slug: "termodynamika", x: 540, y: 168, width: 130 },
  { slug: "fale-mechaniczne", x: 710, y: 116, width: 130 },
].map((node) => ({ ...node, topic: getTopic(node.slug) }));

const edges: [string, string][] = [
  ["kinematyka", "dynamika"],
  ["dynamika", "praca-moc-energia"],
  ["praca-moc-energia", "bryla-sztywna"],
  ["praca-moc-energia", "grawitacja"],
  ["praca-moc-energia", "drgania"],
  ["praca-moc-energia", "termodynamika"],
  ["drgania", "fale-mechaniczne"],
];

const nodeBySlug = Object.fromEntries(nodes.map((node) => [node.slug, node]));

// From the right middle of one box to the left middle of the other: a
// straight line on the same row, an S-curve (cubic Bézier) otherwise
function edgePath(from: string, to: string): string {
  const a = nodeBySlug[from];
  const b = nodeBySlug[to];
  const x1 = a.x + a.width;
  const y1 = a.y + NODE_HEIGHT / 2;
  const x2 = b.x - 4; // leave room for the arrowhead
  const y2 = b.y + NODE_HEIGHT / 2;
  if (y1 === y2) return `M${x1} ${y1} H${x2}`;
  return `M${x1} ${y1} C${x1 + 35} ${y1} ${x2 - 35} ${y2} ${x2} ${y2}`;
}

// Chain shown as stickers on phones, where the drawing would be too small
const phoneChain = ["kinematyka", "dynamika", "praca-moc-energia"];
const phoneBranches = ["bryla-sztywna", "grawitacja", "drgania"];
const hiddenCount = topics.length - phoneChain.length - phoneBranches.length;

// The small map inside the "Mapa fizyki" tile on the landing page
export default function CourseMiniMap() {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold md:hidden">
        {[...phoneChain, ...phoneBranches].map((slug, index) => {
          const topic = getTopic(slug);
          const recorded = isRecorded(topic);
          return (
            <Fragment key={slug}>
              <span
                className={`rounded-lg border-2 px-2.5 py-1.5 ${
                  recorded
                    ? "border-ink sticker"
                    : "border-dashed border-ghost-line bg-ghost text-ghost-ink"
                }`}
                style={recorded ? { backgroundColor: groups[topic.group].color } : undefined}
              >
                {topic.name}
              </span>
              {index < phoneChain.length && <span aria-hidden="true">→</span>}
            </Fragment>
          );
        })}
        <span className="rounded-lg border-2 border-dashed border-ghost-line bg-ghost px-2.5 py-1.5 text-ghost-ink">
          + {hiddenCount} kolejnych
        </span>
      </div>

      <svg
        viewBox="0 0 860 216"
        role="img"
        aria-label="Fragment mapy działów: kinematyka, dynamika, praca moc i energia i działy, które z nich wynikają"
        className="hidden w-full font-sans md:block"
        fontSize={13}
        fontWeight={700}
      >
        <defs>
          <marker
            id="minimap-arrow"
            viewBox="0 0 10 10"
            refX={9}
            refY={5}
            markerWidth={7}
            markerHeight={7}
            orient="auto"
          >
            <path d="M0 0 L10 5 L0 10 z" className="fill-ink" />
          </marker>
        </defs>

        <g fill="none" strokeWidth={1.8} markerEnd="url(#minimap-arrow)" className="stroke-ink">
          {edges.map(([from, to]) => (
            <path
              key={`${from}-${to}`}
              d={edgePath(from, to)}
              // Dashed arrows lead to topics that aren't recorded yet
              strokeDasharray={isRecorded(nodeBySlug[to].topic) ? undefined : "4 4"}
            />
          ))}
        </g>

        {nodes.map(({ slug, x, y, width, topic }) =>
          isRecorded(topic) ? (
            <g key={slug}>
              {/* Hard shadow: the same box in ink, 3 units lower right */}
              <rect x={x + 3} y={y + 3} width={width} height={NODE_HEIGHT} rx={9} className="fill-ink" />
              <rect
                x={x}
                y={y}
                width={width}
                height={NODE_HEIGHT}
                rx={9}
                fill={groups[topic.group].color}
                strokeWidth={2}
                className="stroke-ink"
              />
              <text x={x + width / 2} y={y + 23} textAnchor="middle" className="fill-ink">
                {topic.name}
              </text>
            </g>
          ) : (
            <g key={slug}>
              <rect
                x={x}
                y={y}
                width={width}
                height={NODE_HEIGHT}
                rx={9}
                strokeWidth={2}
                strokeDasharray="5 4"
                className="fill-ghost stroke-ghost-line"
              />
              <text
                x={x + width / 2}
                y={y + 23}
                textAnchor="middle"
                fontWeight={600}
                className="fill-ghost-ink"
              >
                {topic.name}
              </text>
            </g>
          ),
        )}
      </svg>
    </>
  );
}
