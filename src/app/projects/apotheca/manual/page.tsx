import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { ApothecaExplorer } from "@/components/ApothecaExplorer";
import { FadeIn } from "@/components/FadeIn";
import manual from "@/data/apotheca-manual.json";

export const metadata = {
  title: "apotheca interactive manual | shapetaker",
  description: "Apotheca's screens as the handheld draws them: point at any part to see what it does, click it to see it used.",
};

export default function ApothecaManualPage() {
  return (
    <main className="module-page">
      <section className="module-page__hero">
        <div className="module-page__intro">
          <FadeIn direction="up" delay={50}>
            <Link className="back-link" href="/projects/apotheca">
              <ArrowLeft size={16} aria-hidden="true" />
              apotheca
            </Link>
          </FadeIn>
          <FadeIn direction="up" delay={150}>
            <span className="eyebrow">
              <BookOpen size={15} aria-hidden="true" />
              interactive manual
            </span>
            <h1 className="project-page__title">apotheca, hands on</h1>
            <p>
              The handheld&apos;s own screens, drawn by Apotheca{manual.build ? ` (build ${manual.build})` : ""}. Point at any part to see what it is and
              which buttons act on it. Click it again to watch it being used, with the keys shown under the screen and the real sound.
            </p>
          </FadeIn>
        </div>
        <ApothecaExplorer />
      </section>
    </main>
  );
}
