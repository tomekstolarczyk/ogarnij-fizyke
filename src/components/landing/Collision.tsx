"use client";

import { useState } from "react";

// A proton-proton collision drawn the way event displays at CERN look: tracks
// bent by the magnet inside the rings of the detector, across the beam. Only a
// picture, nothing here is real data. Click for the next event.

const OUTER = 440; // radius of the detector
const RINGS = [70, 120, 215, 400, OUTER];
const SECTORS = 18; // like in ALICE's main tracking chamber
const TRACKS = 74;

// A tiny random generator with a seed: the same event looks the same on the
// server and in the browser, otherwise React would complain
function randomFrom(seed: number) {
  let state = seed * 2654435761;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Track = { path: string; end: number; isProton: boolean; brightness: number; length: number };

function makeEvent(seed: number): Track[] {
  const random = randomFrom(seed);
  const pair = random() * 2 * Math.PI; // where the two protons fly
  return Array.from({ length: TRACKS }, (_, index) => {
    const isProton = index >= TRACKS - 2;
    const angle = isProton ? pair + (index % 2) * 0.16 : random() * 2 * Math.PI;
    // A charged particle flies along a circle; slow ones along a tight one
    const bend = isProton ? 900 : 230 + 1500 * random() ** 2.2;
    const side = isProton || random() < 0.5 ? 1 : 0;
    const turn = Math.asin(OUTER / (2 * bend)) * (side ? 1 : -1);
    const end = angle + turn;
    return {
      path: `M0 0 A${bend.toFixed(0)} ${bend.toFixed(0)} 0 0 ${side} ${(OUTER * Math.cos(end)).toFixed(1)} ${(OUTER * Math.sin(end)).toFixed(1)}`,
      end,
      isProton,
      brightness: isProton ? 1 : 0.16 + 0.5 * random(),
      length: isProton ? 38 : 6 + 34 * random() ** 3,
    };
  });
}

export default function Collision({ className = "" }: { className?: string }) {
  const [seed, setSeed] = useState(1);
  const tracks = makeEvent(seed);
  return (
    <button type="button" onClick={() => setSeed(seed + 1)} aria-label="Zderz jeszcze raz" className={`block cursor-pointer ${className}`}>
      <svg viewBox="-500 -500 1000 1000" fill="none" aria-hidden="true" className="w-full">
        <g className="stroke-foreground/15">
          {RINGS.map((radius) => (
            <circle key={radius} r={radius} />
          ))}
          {Array.from({ length: SECTORS }, (_, i) => {
            const angle = (i / SECTORS) * 2 * Math.PI;
            const [x, y] = [Math.cos(angle), Math.sin(angle)];
            return <path key={i} d={`M${(215 * x).toFixed(1)} ${(215 * y).toFixed(1)} L${(400 * x).toFixed(1)} ${(400 * y).toFixed(1)}`} />;
          })}
        </g>
        {/* key: a new event is a new element, so its tracks fly out again */}
        <g key={seed} strokeLinecap="round">
          {tracks.map((track, index) => {
            const [x, y] = [Math.cos(track.end), Math.sin(track.end)];
            const from = OUTER + 8;
            return (
              <g key={index} opacity={track.brightness} className={track.isProton ? "stroke-accent" : "stroke-foreground"}>
                <path
                  d={track.path}
                  pathLength={1}
                  strokeWidth={track.isProton ? 5 : 2}
                  className="[stroke-dasharray:1] motion-safe:animate-track"
                />
                <path
                  d={`M${(from * x).toFixed(1)} ${(from * y).toFixed(1)} L${((from + track.length) * x).toFixed(1)} ${((from + track.length) * y).toFixed(1)}`}
                  strokeWidth={5}
                  strokeLinecap="butt"
                  className="motion-safe:animate-fade motion-safe:[animation-delay:500ms]"
                />
              </g>
            );
          })}
          <circle r={7} className="fill-foreground" />
        </g>
      </svg>
    </button>
  );
}
