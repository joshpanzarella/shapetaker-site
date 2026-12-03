"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type ModuleTile = {
  slug: string;
  name: string;
  kind: string;
  hp: number;
  type: string;
  panel?: { src: string; width: number; height: number; alt: string };
};

// The VCV Rack modules as small tiles, the real panel on each, with buttons to show one type at a time. The types
// and their order come from src/lib/module-types.ts, the same list /manuals groups by.
export function ModuleTiles({ tiles, types }: { tiles: ModuleTile[]; types: { type: string; short: string; count: number }[] }) {
  const [shown, setShown] = useState<string | null>(null);
  const visible = shown ? tiles.filter((t) => t.type === shown) : tiles;

  return (
    <div className="module-tiles">
      <div className="module-filter" role="group" aria-label="show modules by type">
        <button type="button" aria-pressed={shown === null} onClick={() => setShown(null)}>
          all <span className="module-filter__count">{tiles.length}</span>
        </button>
        {types.map((t) => (
          <button type="button" key={t.type} aria-pressed={shown === t.type} title={t.type} onClick={() => setShown(t.type)}>
            {t.short} <span className="module-filter__count">{t.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown ? `${visible.length} ${shown}` : `all ${tiles.length} modules`}
      </p>
      <ul className="module-tiles__grid">
        {visible.map((tile) => (
          <li key={tile.slug} className={tile.hp >= 30 ? "module-tile module-tile--wide" : "module-tile"}>
            <Link href={`/modules/${tile.slug}`} className="module-tile__link">
              <span className="module-tile__panel">
                {tile.panel && (
                  <Image
                    src={tile.panel.src}
                    alt=""
                    width={tile.panel.width}
                    height={tile.panel.height}
                    sizes={`${Math.ceil((190 * tile.panel.width) / tile.panel.height)}px`}
                  />
                )}
              </span>
              <span className="module-tile__text">
                <span className="module-tile__name">{tile.name}</span>
                <span className="module-tile__kind">{tile.kind}</span>
                <span className="module-tile__hp">{tile.hp} hp</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
