"use client";

import { useSyncExternalStore } from "react";

// What the visitor has ticked off: watched films and solved tasks. Kept in the
// browser's localStorage, so there are no accounts and nothing leaves the
// computer (and another device doesn't know about it).
const KEY = "ogarnij-fizyke:done";
const CHANGED = "ogarnij-fizyke:changed";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange); // this tab
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]"; // storage switched off in the browser
  }
}

// Ids: youtubeId of a film, "2025-maj/3" for a task
export function useDone() {
  // The raw text is compared, not the array: a new array on every read would
  // look like a change to React and never stop re-rendering
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const done = new Set<string>(JSON.parse(raw));

  function toggle(id: string) {
    const next = new Set(done);
    if (!next.delete(id)) next.add(id);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      return;
    }
    window.dispatchEvent(new Event(CHANGED));
  }
  return { done, toggle };
}
