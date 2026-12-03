import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import { MorphingTitle } from "@/components/MorphingTitle";
import { FadeIn } from "@/components/FadeIn";
import { PageHeader } from "@/components/PageHeader";
import { PanelRow } from "@/components/PanelRow";
import { HandheldScreen } from "@/components/HandheldScreen";
import { ModuleTiles, type ModuleTile } from "@/components/ModuleTiles";
import { groupedModules, moduleKind } from "@/lib/module-types";
import { apothecaPhoto } from "@/lib/apotheca-photos";
import facts from "@/data/apotheca-facts.json";

export const metadata = {
  title: "projects | shapetaker",
  description: "Apotheca, a music workstation for a game handheld, and every Shapetaker module for VCV Rack.",
};

const MANUAL_MD_URL = "https://github.com/joshpanzarella/apotheca/blob/main/docs/manual.md";

// The panels beside the page title, by slug.
const HEADER_PANELS = ["clairaudient", "legion", "reverie", "fatebinder", "specula", "involution", "nocturne-tv"];

const n = (value: number) => value.toLocaleString("en-US");

export default function ProjectsPage() {
  const groups = groupedModules();
  const tiles: ModuleTile[] = groups.flatMap(({ type, modules }) =>
    modules.map((m) => ({
      slug: m.slug,
      name: m.name,
      kind: moduleKind(m),
      hp: m.hp,
      type,
      panel: m.panelImage,
    })),
  );
  const types = groups.map(({ type, short, modules }) => ({ type, short, count: modules.length }));

  const numbers = [
    { value: facts.song.tracks, label: "tracks" },
    { value: facts.instruments.length, label: "instruments" },
    { value: facts.synthPresets, label: "synth presets" },
    { value: facts.effects.typeCount, label: "effects" },
  ];

  return (
    <main className="page-shell projects-page">
      <PageHeader art={<PanelRow slugs={HEADER_PANELS} />}>
        <MorphingTitle title="projects" as="h1" />
        <p>
          standalone software and vcv rack modules, everything
          shapetaker ships.
        </p>
      </PageHeader>

      <FadeIn direction="up">
        <section className="proj-apo" aria-labelledby="proj-apo-title">
          <div className="proj-apo__art">
            <HandheldScreen
              photo={apothecaPhoto("hero")}
              still="/apotheca/manual/song.png"
              alt="Apotheca's SONG screen: three tracks across, eight scenes down"
              sizes="(max-width: 960px) calc(100vw - 4rem), 40vw"
              priority
            />
            <div className="proj-apo__stills" aria-hidden="true">
              {["/apotheca/manual/drums.png", "/apotheca/manual/morph.png", "/apotheca/manual/fx.png"].map((src) => (
                <span className="screen-frame" key={src}>
                  <Image src={src} alt="" width={640} height={480} sizes="(max-width: 960px) 28vw, 12vw" />
                </span>
              ))}
            </div>
          </div>
          <div className="proj-apo__body">
            <div className="spec-row" aria-label="project status">
              <span>alpha</span>
              <span>free and open source</span>
            </div>
            <h2 className="proj-apo__title" id="proj-apo-title">apotheca</h2>
            <p className="proj-apo__lead">
              a handheld DAW for retro gaming devices. self-contained, fast,
              free, and open source.
            </p>
            <p>
              It runs on the buttons of an Anbernic RG40XXV, a $60 game handheld. Synths, a sampler, a drum kit and
              songs made of scenes, all in your pocket.
            </p>
            <ul className="proj-apo__numbers" aria-label="apotheca in numbers">
              {numbers.map((item) => (
                <li key={item.label}>
                  <span className="proj-apo__value">{n(item.value)}</span>
                  <span className="proj-apo__label">{item.label}</span>
                </li>
              ))}
            </ul>
            <div className="proj-apo__actions">
              <Link className="button button--primary" href="/projects/apotheca">
                see apotheca
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link className="button button--ghost" href="/projects/apotheca/manual">
                <BookOpen size={15} aria-hidden="true" />
                interactive manual
              </Link>
              <Link className="inline-link" href={MANUAL_MD_URL}>
                <ExternalLink size={15} aria-hidden="true" />
                the full manual
              </Link>
            </div>
          </div>
        </section>
      </FadeIn>

      <section className="projects-modules" aria-labelledby="projects-modules-title">
        <FadeIn direction="up">
          <div className="section-heading">
            <h2 id="projects-modules-title">vcv rack modules.</h2>
            <p className="section-heading__lead">
              {tiles.length} of them so far. Pick a type to narrow it down, or click a panel to open its manual.
            </p>
          </div>
        </FadeIn>
        <ModuleTiles tiles={tiles} types={types} />
      </section>
    </main>
  );
}
