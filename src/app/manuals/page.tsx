import type React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MorphingTitle } from "@/components/MorphingTitle";
import { ModuleMark, hasModuleMark } from "@/components/ModuleMark";
import { getVisibleModules, type ModuleSpec } from "@/data/modules";

export const metadata = {
  title: "manuals | shapetaker"
};

// The VCV Rack modules by what they are, in the order the page shows them. A module not named here falls
// under "other", so a new one is never hidden.
const MODULE_TYPES: { type: string; slugs: string[] }[] = [
  { type: "oscillators", slugs: ["clairaudient", "torsion", "entanglement", "legion"] },
  { type: "instruments", slugs: ["athanor", "tetrarch", "concordance", "reliquary"] },
  { type: "filters", slugs: ["involution", "incantation", "figura"] },
  { type: "effects", slugs: ["reverie", "tessellation", "chiaroscuro"] },
  { type: "sequencers and generators", slugs: ["transmutation", "campanile", "susurrus", "evocation", "fatebinder"] },
  { type: "mixing and routing", slugs: ["chimera", "divergence"] },
  { type: "scopes, meters and visuals", slugs: ["dioptra", "specula", "augury", "nocturne-tv"] },
  { type: "expanders and utilities", slugs: ["recollect", "alembic", "crucible", "utility-panel"] },
];

// Each module's kind in a few words, for its small tile here (the long description is on its own page).
const MODULE_KINDS: Record<string, string> = {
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

function groupedModules() {
  const visible = getVisibleModules();
  const bySlug = new Map(visible.map((m) => [m.slug, m]));
  const placed = new Set<string>();
  const groups: { type: string; modules: ModuleSpec[] }[] = [];
  for (const { type, slugs } of MODULE_TYPES) {
    const modules = slugs.map((s) => bySlug.get(s)).filter((m): m is ModuleSpec => Boolean(m));
    modules.forEach((m) => placed.add(m.slug));
    if (modules.length) groups.push({ type, modules });
  }
  const other = visible.filter((m) => !placed.has(m.slug));
  if (other.length) groups.push({ type: "other", modules: other });
  return groups;
}

export default function ManualsPage() {
  const groups = groupedModules();
  return (
    <main className="page-shell">
      <section className="page-heading">
        <span className="eyebrow">manual library</span>
        <MorphingTitle title="manuals" as="h1" />
        <p>every manual, by the software it belongs to. each one combines reference material, control notes, and demo media.</p>
      </section>

      <section className="manual-group" aria-labelledby="manuals-apotheca">
        <h2 className="manual-group__title" id="manuals-apotheca">apotheca</h2>
        <div className="manual-index">
          <article className="manual-index__item">
            <div>
              <span className="eyebrow">interactive</span>
              <h3>apotheca</h3>
              <p>the handheld&apos;s own screens: point at any part to see what it does, and watch it being used, with sound.</p>
            </div>
            <Link className="button button--ghost" href="/projects/apotheca/manual">
              open
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </article>
          <article className="manual-index__item">
            <div>
              <span className="eyebrow">reference</span>
              <h3>full manual</h3>
              <p>every screen, button and setting in one document, on github.</p>
            </div>
            <Link className="button button--ghost" href="https://github.com/joshpanzarella/apotheca/blob/main/docs/manual.md">
              open
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <section className="manual-group" aria-labelledby="manuals-vcv">
        <h2 className="manual-group__title" id="manuals-vcv">vcv rack modules</h2>
        {groups.map(({ type, modules }) => (
          <div className="manual-group__type" key={type}>
            <span className="eyebrow manual-group__type-title">{type}</span>
            <div className="manual-tiles">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <Link
                    className="manual-tile"
                    key={module.slug}
                    href={`/modules/${module.slug}`}
                    style={{ "--tile-accent": module.accent, "--tile-accent-soft": module.accentSoft } as React.CSSProperties}
                  >
                    <span className="manual-tile__mark" aria-hidden="true">
                      {hasModuleMark(module.slug) ? <ModuleMark slug={module.slug} size={30} /> : <Icon size={22} strokeWidth={1.6} />}
                    </span>
                    <span className="manual-tile__text">
                      <span className="manual-tile__name">{module.name}</span>
                      <span className="manual-tile__kind">{MODULE_KINDS[module.slug] ?? module.category}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
