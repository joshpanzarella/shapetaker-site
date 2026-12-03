import { getVisibleModules, type ModuleSpec } from "@/data/modules";

// The VCV Rack modules by what they are, in the order the pages show them. /manuals and /projects both group by
// this list, so the two can never disagree. A module not named here falls under "other", so a new one is never
// hidden. `short` is the word on the filter buttons on /projects.
export const MODULE_TYPES: { type: string; short: string; slugs: string[] }[] = [
  { type: "oscillators", short: "oscillators", slugs: ["clairaudient", "torsion", "entanglement", "legion"] },
  { type: "instruments", short: "instruments", slugs: ["athanor", "tetrarch", "concordance", "reliquary"] },
  { type: "filters", short: "filters", slugs: ["involution", "incantation", "figura"] },
  { type: "effects", short: "effects", slugs: ["reverie", "tessellation", "chiaroscuro"] },
  { type: "sequencers and generators", short: "sequencers", slugs: ["transmutation", "campanile", "susurrus", "evocation", "fatebinder"] },
  { type: "mixing and routing", short: "mixing", slugs: ["chimera", "divergence"] },
  { type: "scopes, meters and visuals", short: "scopes", slugs: ["dioptra", "specula", "augury", "nocturne-tv"] },
  { type: "expanders and utilities", short: "utilities", slugs: ["recollect", "alembic", "crucible", "utility-panel"] },
];

// Each module's kind in a few words, for its small tile (the long description is on its own page).
export const MODULE_KINDS: Record<string, string> = {
  clairaudient: "stereo dual oscillator",
  torsion: "phase distortion oscillator",
  entanglement: "fm oscillator",
  legion: "super saw oscillator",
  athanor: "strummed chord instrument",
  tetrarch: "drum machine",
  concordance: "paraphonic ensemble",
  reliquary: "granular memory",
  involution: "dual morphing filter",
  incantation: "resonant filter bank",
  figura: "morphing filter cube",
  reverie: "plate reverb",
  tessellation: "stereo delay network",
  chiaroscuro: "vca and distortion",
  transmutation: "chord sequencer",
  campanile: "chord arpeggiator",
  susurrus: "gliding chord voices",
  evocation: "gesture envelope",
  fatebinder: "euclidean lfo",
  chimera: "performance mixer",
  divergence: "stereo routing switch",
  dioptra: "oscilloscope",
  specula: "vu meters",
  augury: "chord identifier",
  "nocturne-tv": "video synthesizer",
  recollect: "gesture memory expander",
  alembic: "output expander",
  crucible: "input expander",
  "utility-panel": "blank panel",
};

export type ModuleGroup = { type: string; short: string; modules: ModuleSpec[] };

export function moduleKind(module: ModuleSpec) {
  return MODULE_KINDS[module.slug] ?? module.status.toLowerCase();
}

export function groupedModules(): ModuleGroup[] {
  const visible = getVisibleModules();
  const bySlug = new Map(visible.map((m) => [m.slug, m]));
  const placed = new Set<string>();
  const groups: ModuleGroup[] = [];
  for (const { type, short, slugs } of MODULE_TYPES) {
    const modules = slugs.map((s) => bySlug.get(s)).filter((m): m is ModuleSpec => Boolean(m));
    modules.forEach((m) => placed.add(m.slug));
    if (modules.length) groups.push({ type, short, modules });
  }
  const other = visible.filter((m) => !placed.has(m.slug));
  if (other.length) groups.push({ type: "other", short: "other", modules: other });
  return groups;
}
