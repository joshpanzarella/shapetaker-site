// One mark for each VCV Rack module: a line drawing on a 32-unit grid, drawn from what the module does, in the
// module's own colour (currentColor). Used where a module is shown small (the manuals page's tiles).
import type { ReactNode } from "react";

const MARKS: Record<string, ReactNode> = {
  // two sigmoid voices, V and Z, crossing
  clairaudient: (
    <>
      <path d="M4 24 C 12 24, 12 8, 20 8 S 28 8, 28 8" />
      <path d="M4 8 C 12 8, 12 24, 20 24 S 28 24, 28 24" opacity="0.55" />
    </>
  ),
  // one cycle bent by phase distortion: a slow rise, a sudden fall
  torsion: <path d="M4 16 C 10 16, 14 5, 18 5 L 20 27 C 24 27, 26 16, 28 16" />,
  // a constellation: operators joined by their modulation
  entanglement: (
    <>
      <path d="M6 22 L 13 9 L 21 14 L 26 6 M13 9 L 16 26 L 21 14 M6 22 L 16 26" opacity="0.6" />
      <circle cx="6" cy="22" r="2" /><circle cx="13" cy="9" r="2" /><circle cx="21" cy="14" r="2" />
      <circle cx="26" cy="6" r="2" /><circle cx="16" cy="26" r="2" />
    </>
  ),
  // seven saws, each a little apart
  legion: (
    <>
      <path d="M4 24 L 16 8 L 16 24 L 28 8 L 28 24" />
      <path d="M4 20 L 16 4 L 16 20 L 28 4 L 28 20" opacity="0.35" />
      <path d="M4 28 L 16 12 L 16 28 L 28 12 L 28 28" opacity="0.35" />
    </>
  ),
  // the furnace's dome over strummed strings
  athanor: (
    <>
      <path d="M6 14 A 10 10 0 0 1 26 14" />
      <path d="M8 18 V 28 M12 18 V 28 M16 18 V 28 M20 18 V 28 M24 18 V 28" opacity="0.7" />
    </>
  ),
  // four rulers: four voices in a square
  tetrarch: (
    <>
      <rect x="6" y="6" width="8" height="8" /><rect x="18" y="6" width="8" height="8" />
      <rect x="6" y="18" width="8" height="8" /><rect x="18" y="18" width="8" height="8" fill="currentColor" />
    </>
  ),
  // pipes divided down from one clock
  concordance: <path d="M6 28 V 4 M11 28 V 10 M16 28 V 15 M21 28 V 19 M26 28 V 22 M4 28 H 28" />,
  // a casket; its memory fading into grains
  reliquary: (
    <>
      <path d="M7 14 H 25 V 27 H 7 Z M7 14 L 16 7 L 25 14" />
      <circle cx="12" cy="21" r="1.4" fill="currentColor" /><circle cx="17" cy="19" r="1.1" fill="currentColor" opacity="0.7" />
      <circle cx="21" cy="23" r="0.8" fill="currentColor" opacity="0.4" />
    </>
  ),
  // the strange attractor's two wings, folding inward
  involution: (
    <>
      <path d="M16 16 C 10 8, 3 10, 5 16 C 7 22, 13 20, 16 16 C 19 12, 25 10, 27 16 C 29 22, 22 24, 16 16" />
      <circle cx="16" cy="16" r="1.4" fill="currentColor" />
    </>
  ),
  // eight resonant peaks
  incantation: <path d="M3 26 L 5 26 L 6 12 L 7 26 L 9 26 L 10 18 L 11 26 L 13 26 L 14 8 L 15 26 L 17 26 L 18 16 L 19 26 L 21 26 L 22 10 L 23 26 L 25 26 L 26 20 L 27 26 L 29 26" />,
  // a cube, a point moving inside it
  figura: (
    <>
      <path d="M16 4 L 27 10 V 22 L 16 28 L 5 22 V 10 Z M16 4 V 16 M5 10 L 16 16 L 27 10" opacity="0.6" />
      <path d="M16 16 V 28" opacity="0.6" />
      <circle cx="19" cy="17" r="2" fill="currentColor" />
    </>
  ),
  // a sound and its fading reflections
  reverie: (
    <>
      <circle cx="9" cy="16" r="2" fill="currentColor" />
      <path d="M14 10 A 8 8 0 0 1 14 22" /><path d="M19 7 A 12 12 0 0 1 19 25" opacity="0.65" />
      <path d="M24 4 A 16 16 0 0 1 24 28" opacity="0.35" />
    </>
  ),
  // three delays tiling into each other
  tessellation: (
    <>
      <path d="M16 5 L 28 26 H 4 Z" /><path d="M10 15.5 H 22 L 16 26 Z" opacity="0.65" />
      <path d="M13 21 H 19 L 16 15.5 Z" opacity="0.35" />
    </>
  ),
  // light against shadow
  chiaroscuro: (
    <>
      <circle cx="16" cy="16" r="11" />
      <path d="M16 5 A 11 11 0 0 1 16 27 Z" fill="currentColor" />
    </>
  ),
  // mercury, the sign of change
  transmutation: (
    <>
      <circle cx="16" cy="14" r="6" />
      <path d="M10 4 A 6 6 0 0 0 22 4 M16 20 V 29 M12 25 H 20" />
    </>
  ),
  // a bell
  campanile: (
    <>
      <path d="M9 24 C 9 14, 10 7, 16 7 C 22 7, 23 14, 23 24 Z M6 24 H 26" />
      <circle cx="16" cy="27" r="1.6" fill="currentColor" /><path d="M16 7 V 4" />
    </>
  ),
  // a whisper: three soft waves, gliding
  susurrus: (
    <>
      <path d="M4 10 C 8 6, 12 14, 16 10 S 24 6, 28 10" opacity="0.4" />
      <path d="M4 16 C 8 12, 12 20, 16 16 S 24 12, 28 16" />
      <path d="M4 22 C 8 18, 12 26, 16 22 S 24 18, 28 22" opacity="0.65" />
    </>
  ),
  // a gesture drawn by hand, its playheads on it
  evocation: (
    <>
      <path d="M4 26 C 7 8, 11 6, 14 14 S 20 24, 23 12 S 27 6, 28 8" />
      <circle cx="9" cy="12" r="1.6" fill="currentColor" /><circle cx="20" cy="20" r="1.6" fill="currentColor" />
    </>
  ),
  // a radar: beats spread evenly round a circle
  fatebinder: (
    <>
      <circle cx="16" cy="16" r="11" opacity="0.6" /><path d="M16 16 L 24 8" />
      <circle cx="16" cy="5" r="1.8" fill="currentColor" /><circle cx="26.5" cy="19" r="1.8" fill="currentColor" />
      <circle cx="9.5" cy="25" r="1.8" fill="currentColor" />
    </>
  ),
  // four faders
  chimera: (
    <>
      <path d="M8 4 V 28 M13 4 V 28 M19 4 V 28 M24 4 V 28" opacity="0.45" />
      <path d="M6 20 H 10 M11 10 H 15 M17 16 H 21 M22 24 H 26" strokeWidth="3" />
    </>
  ),
  // one way in, three out
  divergence: (
    <>
      <path d="M4 16 H 12 M12 16 C 18 16, 20 6, 28 6 M12 16 H 28 M12 16 C 18 16, 20 26, 28 26" />
      <circle cx="12" cy="16" r="1.8" fill="currentColor" />
    </>
  ),
  // a round screen with a trace
  dioptra: (
    <>
      <circle cx="16" cy="16" r="12" />
      <path d="M6 16 C 9 16, 10 9, 13 9 S 17 23, 20 23 S 23 16, 26 16" />
    </>
  ),
  // a needle meter
  specula: (
    <>
      <path d="M5 22 A 12 12 0 0 1 27 22" />
      <path d="M8 16 L 9.5 17.5 M16 10 V 12 M24 16 L 22.5 17.5" opacity="0.6" />
      <path d="M16 24 L 22 12" /><circle cx="16" cy="24" r="1.8" fill="currentColor" />
    </>
  ),
  // three notes read as one chord: a sign seen in them
  augury: (
    <>
      <path d="M16 6 L 26 24 H 6 Z" opacity="0.5" />
      <circle cx="16" cy="6" r="2.2" fill="currentColor" /><circle cx="26" cy="24" r="2.2" fill="currentColor" />
      <circle cx="6" cy="24" r="2.2" fill="currentColor" /><circle cx="16" cy="18" r="1.4" />
    </>
  ),
  // a set with its aerial
  "nocturne-tv": (
    <>
      <rect x="5" y="11" width="22" height="16" rx="3" /><path d="M11 4 L 16 11 L 21 4" />
      <path d="M9 17 H 19 M9 21 H 23" opacity="0.5" />
    </>
  ),
  // two memories, A and B
  recollect: (
    <>
      <circle cx="11" cy="16" r="7" /><circle cx="21" cy="16" r="7" opacity="0.55" />
    </>
  ),
  // the still: a flask and its spout
  alembic: <path d="M8 26 C 4 26, 4 16, 10 14 V 8 H 14 V 14 C 18 15, 19 18, 19 21 L 28 12 M8 26 H 16 C 19 26, 19 23, 19 21" />,
  // the crucible: a pot over the fire
  crucible: (
    <>
      <path d="M6 9 H 26 L 22 23 H 10 Z" />
      <path d="M12 27 C 12 25, 14 25, 14 27 M18 27 C 18 25, 20 25, 20 27" opacity="0.6" />
    </>
  ),
  // a blank panel: its four screws
  "utility-panel": (
    <>
      <rect x="9" y="4" width="14" height="24" />
      <circle cx="12" cy="7" r="1" fill="currentColor" /><circle cx="20" cy="7" r="1" fill="currentColor" />
      <circle cx="12" cy="25" r="1" fill="currentColor" /><circle cx="20" cy="25" r="1" fill="currentColor" />
    </>
  ),
};

export function hasModuleMark(slug: string) {
  return slug in MARKS;
}

export function ModuleMark({ slug, size = 28 }: { slug: string; size?: number }) {
  const mark = MARKS[slug];
  if (!mark) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {mark}
    </svg>
  );
}
