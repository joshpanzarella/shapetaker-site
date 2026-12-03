import type React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MorphingTitle } from "@/components/MorphingTitle";
import Image from "next/image";
import { ModuleMark, hasModuleMark } from "@/components/ModuleMark";
import { PageHeader } from "@/components/PageHeader";
import { PanelRow } from "@/components/PanelRow";
import { groupedModules, moduleKind } from "@/lib/module-types";

export const metadata = {
  title: "manuals | shapetaker"
};

export default function ManualsPage() {
  const groups = groupedModules();
  return (
    <main className="page-shell">
      <PageHeader
        art={
          <div className="page-head__pair">
            <Link href="/projects/apotheca/manual" className="screen-frame" aria-label="Apotheca's interactive manual">
              <Image src="/apotheca/manual/fx.png" alt="Apotheca's FX screen" width={640} height={480} sizes="25vw" />
            </Link>
            <PanelRow slugs={["campanile", "dioptra", "figura", "susurrus"]} />
          </div>
        }
      >
        <MorphingTitle title="manuals" as="h1" />
        <p>every manual, by the software it belongs to. click a part of a panel or a screen and it tells you what it does.</p>
      </PageHeader>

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
                      <span className="manual-tile__kind">{moduleKind(module)}</span>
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
