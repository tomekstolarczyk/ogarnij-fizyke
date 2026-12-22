"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import MapPanel from "@/components/map/MapPanel";
import Light from "@/components/ui/Light";
import { tallMap, wideMap, type MapLayout } from "@/data/mapLayout";
import { tallEdges, wideEdges, type Edge } from "@/lib/mapEdges";

export type MapNode = {
  slug: string;
  label: string; // the short name, under the object
  meta: string; // "12 filmów, 3 h 18 min"
  isRecorded: boolean;
  route: string[]; // slugs of everything to learn before, in order
  object: ReactNode; // the 3D object, prepared on the server
};

// The map of physics. Point at a topic (tap it on a phone) and the light runs
// from kinematics through everything you need before it. With `demo` it shows a
// few routes by itself until somebody touches it.
export default function PhysicsMap({ nodes, demo = [] }: { nodes: MapNode[]; demo?: string[] }) {
  const [active, setActive] = useState<MapNode | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  useDemo(stage, nodes, demo, setActive);
  // Topics on the lit route, with the place in line as the delay of the light
  const route = active ? [...active.route, active.slug] : [];

  // A finger has no "hover": the first tap shows the route, the second one
  // (or the button in the panel) opens the topic
  function onClick(event: MouseEvent, node: MapNode) {
    const isTouch = (event.nativeEvent as unknown as PointerEvent).pointerType === "touch";
    if (!isTouch || active === node) return;
    event.preventDefault();
    setActive(node);
  }

  return (
    <div
      ref={stage}
      className="relative mx-auto aspect-(--tall) w-full max-w-[30rem] lg:aspect-(--wide) lg:max-w-[max(90rem,86vw)]"
      style={
        { "--tall": `${tallMap.width} / ${tallMap.height}`, "--wide": `${wideMap.width} / ${wideMap.height}` } as CSSProperties
      }
    >
      <Lines layout={tallMap} edges={tallEdges} route={route} className="lg:hidden" />
      <Lines layout={wideMap} edges={wideEdges} route={route} className="hidden lg:block" />

      <ul>
        {nodes.map((node, index) => {
          const isLit = route.includes(node.slug);
          return (
            <li
              key={node.slug}
              style={{ ...placeOf(tallMap, node.slug, "tall"), ...placeOf(wideMap, node.slug, "wide"), "--delay": `${index * 55}ms` } as CSSProperties}
              className="absolute top-(--tall-y) left-(--tall-x) w-(--tall-size) -translate-x-1/2 animate-appear [animation-delay:var(--delay)] lg:top-(--wide-y) lg:left-(--wide-x) lg:w-(--wide-size)"
            >
              <Link
                href={`/dzialy/${node.slug}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActive(node)}
                onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && setActive(node)}
                onClick={(event) => onClick(event, node)}
                className={`group block transition-opacity duration-500 ${active && !isLit ? "opacity-20" : ""}`}
              >
                <span className="block transition-transform duration-500 group-hover:scale-110">{node.object}</span>
                <span className="absolute top-full left-1/2 mt-1 flex -translate-x-1/2 items-center gap-2 rounded-full bg-background px-2 py-0.5 text-center text-[15px] leading-tight font-medium whitespace-nowrap">
                  <Light isOn={node.isRecorded} className="size-1.5" />
                  {node.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <MapPanel node={active} names={Object.fromEntries(nodes.map((node) => [node.slug, node.label]))} onClose={() => setActive(null)} />
    </div>
  );
}

// Lights one route after another while the map is on the screen
function useDemo(stage: RefObject<HTMLDivElement | null>, nodes: MapNode[], slugs: string[], show: (node: MapNode) => void) {
  const list = slugs.join(); // a text, so the effect doesn't restart on every render
  useEffect(() => {
    const element = stage.current;
    if (!element || !list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const route = list.split(",").map((slug) => nodes.find((node) => node.slug === slug)!);
    let index = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting) timer = setInterval(() => show(route[index++ % route.length]), 2600);
      },
      { threshold: 0.35 },
    );
    const stop = () => {
      clearInterval(timer);
      observer.disconnect();
    };
    observer.observe(element);
    element.addEventListener("pointerdown", stop);
    element.addEventListener("pointermove", stop);
    return () => {
      stop();
      element.removeEventListener("pointerdown", stop);
      element.removeEventListener("pointermove", stop);
    };
  }, [stage, nodes, list, show]);
}

// Position of an object as CSS variables, in % of the map, so it scales with it
function placeOf(layout: MapLayout, slug: string, prefix: string) {
  const { x, y, size = layout.size } = layout.places[slug];
  return {
    [`--${prefix}-x`]: `${(x / layout.width) * 100}%`,
    [`--${prefix}-y`]: `${((y - size / 2) / layout.height) * 100}%`,
    [`--${prefix}-size`]: `${(size / layout.width) * 100}%`,
  };
}

type LinesProps = { layout: MapLayout; edges: Edge[]; route: string[]; className: string };

function Lines({ layout, edges, route, className }: LinesProps) {
  return (
    <svg viewBox={`0 0 ${layout.width} ${layout.height}`} aria-hidden="true" fill="none" className={`absolute inset-0 size-full ${className}`}>
      {edges.map((edge) => (
        <path key={edge.from + edge.to} d={edge.path} className="stroke-map-line" strokeWidth={1.5} />
      ))}
      {edges.map((edge) => {
        const isLit = route.includes(edge.to) && route.includes(edge.from);
        return (
          <path
            key={edge.from + edge.to}
            d={edge.path}
            pathLength={1} // the length counts as 1, so the dash below is the whole line
            strokeWidth={2.5}
            strokeLinecap="round"
            style={{ transitionDelay: isLit ? `${route.indexOf(edge.to) * 90}ms` : "0ms" }}
            className={`stroke-accent transition-[stroke-dashoffset,opacity] duration-500 ease-linear [stroke-dasharray:1] ${
              isLit ? "opacity-100 [stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]"
            }`}
          />
        );
      })}
    </svg>
  );
}
