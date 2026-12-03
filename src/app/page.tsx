import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { FadeIn } from "@/components/FadeIn";
import { HandheldScreen } from "@/components/HandheldScreen";
import { getVisibleModules } from "@/data/modules";
import { getBlogPosts } from "@/lib/blog";
import { apothecaPhoto } from "@/lib/apotheca-photos";
import facts from "@/data/apotheca-facts.json";

// The panels shown fanned out on the VCV Rack door, by slug (any that is gone is skipped).
const DOOR_PANELS = ["clairaudient", "involution", "reverie", "legion", "fatebinder", "specula", "torsion"];

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).toLowerCase();
}

export default function Home() {
  const modules = getVisibleModules().filter((m) => m.panelImage);
  const doorPanels = DOOR_PANELS.flatMap((slug) => modules.filter((m) => m.slug === slug));
  const notes = [...getBlogPosts()].sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date)).slice(0, 3);
  const heroPhoto = apothecaPhoto("hero");

  return (
    <main className="home">
      <section className="home-intro">
        <FadeIn direction="up" delay={50} className="home-intro__text">
          <h1 className="home-intro__line">instruments and tools for making music.</h1>
          <p className="home-intro__sub">
            A pocket music workstation that runs on a $60 game handheld, and {modules.length} modules for VCV Rack.
            I build them to use them myself, and every one has a manual here.
          </p>
        </FadeIn>
        <FadeIn direction="up" delay={150} className="home-index-wrap">
          <nav className="home-index" aria-label="on this site">
            <Link href="/projects/apotheca">
              <span className="home-index__kind">handheld</span>
              <span className="home-index__name">apotheca</span>
              <span className="home-index__meta">{facts.instruments.length} instruments, {facts.effects.typeCount} effects</span>
            </Link>
            <Link href="/manuals">
              <span className="home-index__kind">vcv rack</span>
              <span className="home-index__name">{modules.length} modules</span>
              <span className="home-index__meta">a manual for each</span>
            </Link>
            {notes[0] && (
              <Link href={`/blog/${notes[0].slug}`}>
                <span className="home-index__kind">latest note</span>
                <span className="home-index__name">{notes[0].frontmatter.title.toLowerCase()}</span>
                <span className="home-index__meta">{formatDate(notes[0].frontmatter.date)}</span>
              </Link>
            )}
          </nav>
        </FadeIn>
      </section>

      <section className="home-doors" aria-label="what shapetaker makes">
        <FadeIn direction="up" delay={100} className="home-door-wrap">
          <article className="home-door home-door--apotheca">
            <div className="home-door__art">
              <HandheldScreen
                photo={heroPhoto}
                still="/apotheca/manual/song.png"
                alt="Apotheca's SONG screen: three tracks across, eight scenes down"
                sizes="(max-width: 960px) calc(100vw - 4rem), 44vw"
                priority
              />
              <div className="home-door__stills" aria-hidden="true">
                {["/apotheca/manual/drums.png", "/apotheca/manual/morph.png", "/apotheca/manual/fx.png"].map((src) => (
                  <span className="screen-frame" key={src}>
                    <Image src={src} alt="" width={640} height={480} sizes="(max-width: 960px) 30vw, 14vw" />
                  </span>
                ))}
              </div>
            </div>
            <div className="home-door__body">
              <span className="eyebrow">the handheld</span>
              <h2 className="home-door__title">apotheca</h2>
              <p>
                A sort of DAW for retro gaming handhelds. {facts.song.tracks} tracks, {facts.synthCount} synths, a sampler,
                a drum kit and {facts.effects.typeCount} effects, all on the buttons of an Anbernic RG40XXV. Free and open source.
              </p>
              <div className="home-door__actions">
                <Link className="button button--primary" href="/projects/apotheca">
                  see apotheca
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className="inline-link" href="/projects/apotheca/manual">
                  <BookOpen size={16} aria-hidden="true" />
                  try the interactive manual
                </Link>
              </div>
            </div>
          </article>
        </FadeIn>

        <FadeIn direction="up" delay={200} className="home-door-wrap">
          <article className="home-door home-door--rack">
            <div className="home-door__art home-door__rack">
              <div className="home-door__rack-row">
                {doorPanels.map((m) => (
                  <Link key={m.slug} href={`/modules/${m.slug}`} className="home-door__panel" aria-label={`${m.name} manual`}>
                    <Image
                      src={m.panelImage!.src}
                      alt={m.panelImage!.alt}
                      width={m.panelImage!.width}
                      height={m.panelImage!.height}
                      sizes="(max-width: 960px) 30vw, 12vw"
                    />
                  </Link>
                ))}
              </div>
            </div>
            <div className="home-door__body">
              <span className="eyebrow">vcv rack</span>
              <h2 className="home-door__title">modules</h2>
              <p>
                {modules.length} modules for VCV Rack: oscillators, filters, sequencers, effects, scopes and a TV.
                Each manual has the real panel. Click a knob and it tells you what it does.
              </p>
              <div className="home-door__actions">
                <Link className="button button--primary" href="/manuals">
                  all the manuals
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className="inline-link" href="/projects">
                  the whole catalog
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </FadeIn>
      </section>

      {notes.length > 0 && (
        <section className="content-band content-band--dark home-notes" aria-labelledby="home-notes-title">
          <FadeIn direction="up">
            <div className="section-heading">
              <span className="eyebrow">field notes</span>
              <h2 id="home-notes-title">latest notes.</h2>
            </div>
          </FadeIn>
          <ul className="home-notes__list">
            {notes.map((post, index) => (
              <li key={post.slug} className={index === 0 ? "home-note home-note--first" : "home-note"}>
                <FadeIn direction="up" delay={index * 80} className="h-full">
                  <Link className="home-note__link" href={`/blog/${post.slug}`}>
                    {post.frontmatter.image && (
                      <span className="home-note__image">
                        <Image src={post.frontmatter.image} alt="" fill sizes="(max-width: 760px) calc(100vw - 2rem), 40vw" />
                      </span>
                    )}
                    <span className="home-note__body">
                      <time className="home-note__date" dateTime={post.frontmatter.date}>{formatDate(post.frontmatter.date)}</time>
                      <span className="home-note__title">{post.frontmatter.title}</span>
                      <span className="home-note__summary">{post.frontmatter.summary}</span>
                    </span>
                  </Link>
                </FadeIn>
              </li>
            ))}
          </ul>
          <Link className="inline-link" href="/blog">
            every note
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      )}

      <section className="content-band home-rack" aria-labelledby="home-rack-title">
        <FadeIn direction="up">
          <div className="section-heading">
            <span className="eyebrow">the rack</span>
            <h2 id="home-rack-title">every module, side by side.</h2>
            <p className="section-heading__lead">Scroll along the rails. Click any panel for its manual.</p>
          </div>
        </FadeIn>
        <div className="home-rack__rails" tabIndex={0} aria-label="every VCV Rack module, scroll sideways">
          <ul className="home-rack__row">
            {modules.map((m) => (
              <li key={m.slug}>
                <Link href={`/modules/${m.slug}`} className="home-rack__panel" title={m.name}>
                  <Image
                    src={m.panelImage!.src}
                    alt={`${m.name} panel`}
                    width={m.panelImage!.width}
                    height={m.panelImage!.height}
                    sizes={`${Math.ceil((200 * m.panelImage!.width) / m.panelImage!.height)}px`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
