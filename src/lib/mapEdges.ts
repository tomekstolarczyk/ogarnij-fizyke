import { tallMap, wideMap, type MapLayout, type Place } from "@/data/mapLayout";
import { topics } from "@/data/topics";
import { directPrerequisites } from "@/lib/route";

// Lines of the map as SVG paths, one per direct "B requires A"

export type Edge = { from: string; to: string; path: string };

const LABEL = 40; // room for the name under an object

function radius(layout: MapLayout, place: Place) {
  return (place.size ?? layout.size) / 2;
}

// Wide map: from the edge of one object to the edge of the other, slightly bent
function arc(layout: MapLayout, a: Place, b: Place): string {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / length;
  const uy = (b.y - a.y) / length;
  // Bend sideways (the vector (-uy, ux) is perpendicular to the line), except for flat lines
  const bend = Math.abs(uy) < 0.05 ? 0 : 0.1 * length * Math.sign(ux * uy || 1);
  const start = { x: a.x + ux * radius(layout, a), y: a.y + uy * radius(layout, a) };
  const end = { x: b.x - ux * radius(layout, b) * 0.9, y: b.y - uy * radius(layout, b) * 0.9 };
  const middle = { x: (a.x + b.x) / 2 - uy * bend, y: (a.y + b.y) / 2 + ux * bend };
  return `M${point(start)} Q${point(middle)} ${point(end)}`;
}

// Tall map: down along the middle like a trunk, then a rounded turn to the side
function branch(layout: MapLayout, a: Place, b: Place): string {
  const top = a.y + radius(layout, a) + LABEL;
  const side = Math.sign(b.x - a.x);
  if (a.x === layout.width / 2 && side !== 0) {
    const turn = 26;
    return `M${a.x} ${top} V${b.y - turn} Q${a.x} ${b.y} ${a.x + side * turn} ${b.y} H${b.x - side * radius(layout, b)}`;
  }
  const bottom = b.y - radius(layout, b);
  const half = (top + bottom) / 2;
  return side === 0
    ? `M${a.x} ${top} V${bottom}`
    : `M${a.x} ${top} C${a.x} ${half + 20} ${b.x} ${half - 20} ${b.x} ${bottom}`;
}

const point = ({ x, y }: Place) => `${Math.round(x)} ${Math.round(y)}`;

function edgesOf(layout: MapLayout, draw: typeof arc): Edge[] {
  return topics.flatMap((topic) =>
    directPrerequisites(topic).map((from) => ({
      from,
      to: topic.slug,
      path: draw(layout, layout.places[from], layout.places[topic.slug]),
    })),
  );
}

export const wideEdges = edgesOf(wideMap, arc);
export const tallEdges = edgesOf(tallMap, branch);
