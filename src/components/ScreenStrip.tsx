"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

export type StripScreen = { id: string; src: string; title: string; about: string };

// A row of real screens that scrolls sideways inside itself (never the page), a card at a time with the
// buttons, or by swipe and trackpad. Smooth scrolling only when the reader has not asked for less motion.
export function ScreenStrip({ screens, label }: { screens: StripScreen[]; label: string }) {
  const rowRef = useRef<HTMLUListElement>(null);

  function step(direction: 1 | -1) {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector("li");
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const amount = card ? card.getBoundingClientRect().width + gap : row.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * amount, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className="screen-strip">
      <ul className="screen-strip__row" ref={rowRef} aria-label={label} tabIndex={0}>
        {screens.map((screen) => (
          <li className="screen-strip__card" key={screen.id}>
            <span className="screen-strip__frame">
              <Image src={screen.src} alt={`Apotheca's ${screen.title} screen`} width={640} height={480} sizes="(max-width: 640px) 80vw, 420px" />
            </span>
            <span className="screen-strip__title">{screen.title.toLowerCase()}</span>
            <span className="screen-strip__about">{screen.about}</span>
          </li>
        ))}
      </ul>
      <div className="screen-strip__nav">
        <button type="button" className="screen-strip__button" onClick={() => step(-1)} aria-label="previous screens">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" className="screen-strip__button" onClick={() => step(1)} aria-label="next screens">
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
