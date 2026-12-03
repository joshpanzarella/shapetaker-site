import type React from "react";
import { FadeIn } from "@/components/FadeIn";

// The top of a list page: the title and a line or two on the left, real pictures (screens, panels) on the right
// from 960 px up, so a wide screen's right half is not empty. On a phone the pictures sit under the words.
export function PageHeader({ children, art }: { children: React.ReactNode; art?: React.ReactNode }) {
  return (
    <section className={`page-head${art ? " page-head--art" : ""}`}>
      <FadeIn direction="up" className="page-head__text">
        {children}
      </FadeIn>
      {art && (
        <FadeIn direction="none" delay={150} className="page-head__art">
          {art}
        </FadeIn>
      )}
    </section>
  );
}
