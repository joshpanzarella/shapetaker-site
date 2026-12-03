import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen, Download, ExternalLink, Smartphone } from "lucide-react";
import { FadeIn } from "@/components/FadeIn";
import { ApothecaBuildNote } from "@/components/ApothecaDownload";
import { HandheldScreen } from "@/components/HandheldScreen";
import { ScreenStrip, type StripScreen } from "@/components/ScreenStrip";
import { ClipPlayer } from "@/components/ClipPlayer";
import { apothecaPhoto } from "@/lib/apotheca-photos";
import facts from "@/data/apotheca-facts.json";
import manual from "@/data/apotheca-manual.json";
import {
  APOTHECA_IMAGE_URL,
  APOTHECA_RELEASE_FALLBACK,
  fetchApothecaRelease,
} from "@/lib/apotheca-release";

export const metadata = {
  title: "apotheca | shapetaker",
  description: `A pocket music workstation for the Anbernic RG40XXV: ${facts.song.tracks} tracks, ${facts.synthCount} synths, a sampler, a drum kit and ${facts.effects.typeCount} effects. Free and open source.`,
};

const RELEASES_URL = "https://github.com/joshpanzarella/apotheca/releases";
const GITHUB_URL = "https://github.com/joshpanzarella/apotheca";
const MANUAL_MD_URL = "https://github.com/joshpanzarella/apotheca/blob/main/docs/manual.md";

const n = (value: number) => value.toLocaleString("en-US");
const synth = (word: string) => facts.instruments.find((i) => i.word === word);

// The screens in the strip, by their id in the interactive manual's data: its stills and its own words.
const STRIP_IDS = ["song", "drums", "roll", "chordfx", "kit-voice", "slices", "fm6-voice", "morph", "physic", "cloud", "fx", "mod", "pads", "set-wifi", "help"];

// The clips, by id, captioned from the hot spot that shows each one.
const CLIP_IDS = ["manual-song-cells", "manual-grid-steps", "manual-chordfx", "manual-fill", "manual-slices-cut", "manual-fx-pick"];

function stripScreens(): StripScreen[] {
  return STRIP_IDS.flatMap((id) => {
    const screen = manual.screens.find((s) => s.id === id);
    return screen ? [{ id, src: screen.still, title: screen.title, about: screen.about }] : [];
  });
}

function clips() {
  return CLIP_IDS.flatMap((id) => {
    for (const screen of manual.screens) {
      for (const spot of screen.hotspots) {
        const clip = "clip" in spot ? spot.clip : undefined;
        if (clip && clip.id === id) return [{ id, mp4: clip.mp4, poster: clip.poster, title: spot.title, overview: spot.overview }];
      }
    }
    return [];
  });
}

type Group = {
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  stills: { src: string; alt: string }[];
  items: string[];
};

const presetsLine = (word: string) => {
  const s = synth(word);
  return s && "presets" in s && s.presets ? `${n(s.presets)} presets` : "";
};

const groups: Group[] = [
  {
    id: "instruments",
    eyebrow: "instruments",
    title: `${facts.instruments.length} instruments, one per track.`,
    lead: `I am just a polyphonic kind of guy, so ${facts.synthCount} of them are synths, with ${n(facts.synthPresets)} presets between them. Then a sampler and a drum kit. Every synth has eight macros on its MAIN page and every setting on the pages behind it.`,
    stills: [
      { src: "/apotheca/manual/morph.png", alt: "MORPH's MAIN page: two wavetables drawn above eight macros" },
      { src: "/apotheca/manual/fm6-voice.png", alt: "FM-6's VOICE AND LFO page: the algorithm drawn, with FEEDBACK, TRANSPOSE and the LFO" },
    ],
    items: [],
  },
  {
    id: "effects",
    eyebrow: "effects",
    title: `${facts.effects.typeCount} effects in ${facts.effects.familyCount} families.`,
    lead: `Three slots on every track, sends to ECHO and SPACE (one delay and one reverb the whole song shares), and ${facts.song.masterEffects} more on the MASTER. Hold A on a slot to scroll the list and you hear each one as you go. Let go and it's in.`,
    stills: [{ src: "/apotheca/manual/fx.png", alt: "The FX screen: a track's three effects, its sends, the two buses and the master on the left, a tape delay's dials on the right" }],
    items: [],
  },
  {
    id: "songs",
    eyebrow: "sequencing and songs",
    title: "scenes, not a timeline.",
    lead: `SONG is scenes down and tracks across. Up to ${facts.song.tracks} tracks and ${facts.song.scenes} scenes, each cell 1 to ${facts.song.barsPerCell} bars, each scene played as many times as its REPEATS box says.`,
    stills: [
      { src: "/apotheca/manual/song.png", alt: "The SONG screen: three tracks across, eight scenes down, the REPEATS boxes at the left" },
      { src: "/apotheca/manual/chordfx.png", alt: "Chords on the piano roll, with a chord's effects on the strip below" },
      { src: "/apotheca/manual/mod.png", alt: "The MOD tab: a track's two MODs, the list at the left and the one picked drawn large" },
    ],
    items: [
      `Chords from ${facts.chordPacks} chord packs, stored as JSON you can edit. Hold Y on the piano roll, the arrows pick the chord and the inversion, R1 switches packs.`,
      "Hold X on a chord for its effects: STRUM, ARP, RATCHET and the rest. Hold it on a drum hit for that hit's own step effects.",
      `Automation: SEL + X turns WRITE on, move a knob while it plays and it's written ${facts.song.stepsPerBar} steps a bar. Tap A on the knob and you get its lane, to draw it step by step.`,
      `${facts.song.modsPerTrack} MODs per track: an LFO in time or free, or a STEPPER you draw, on nearly any knob.`,
      "FILL: hold L1 and press Y for a bar that only plays on the scene's last time round. On drums, Y rolls a new fill from the dice.",
      "NEXT SCENE (SEL + Y) copies the scene you're on so you can keep building on top of it.",
      "Throw any single note or chord to a bus, just that once. A fun and quick way to add some sauce to a lead line.",
      "Conditional trigs, swing and FEEL, so the drums don't have to sit dead on the grid.",
      `Undo is SEL + B, ${facts.song.undoSteps} steps deep. Songs save themselves as you go.`,
      "PADS turns the buttons into an instrument, and RECORD writes what you play. A USB MIDI keyboard works too.",
      "Bounce to WAV from the SET tab: the whole song, or each track on its own.",
    ],
  },
  {
    id: "sampling",
    eyebrow: "sampling",
    title: "no samples required, samples welcome.",
    lead: `The drum kit has ${facts.drums.lanes} lanes, and each one plays a built-in drum, one of your recordings, or the drum synth (${facts.drums.synthModels} models, ${facts.drums.namedVoices} named voices, ${facts.drums.kits} built-in kits).`,
    stills: [
      { src: "/apotheca/manual/slices.png", alt: "The slice view: a break drawn large and cut into slices, the bar's steps under it" },
      { src: "/apotheca/manual/kit-voice.png", alt: "The DRUM SYNTH's VOICE view: the model and its picture on top, its knobs under it" },
    ],
    items: [
      "The SAMPLER plays one recording from the keys, with a loop, start and end, and its own EDIT.",
      "Fit a sample to the length you want, in steps or bars, and it keeps its pitch. No more nudging breaks by hand.",
      "Slices: L1 on a lane zooms in and chops the break into slices you play from the grid. Hold Y to move a cut.",
      "CATCH: tap Y and the last 1, 2 or 4 bars the song played become a recording, the whole mix or one track.",
      "Record takes from a microphone, too.",
      "CLOUD turns any of your recordings into clouds of grains.",
    ],
  },
  {
    id: "system",
    eyebrow: "the system",
    title: "its own card, its own WiFi.",
    lead: "Flash a spare microSD card and the handheld boots straight into Apotheca. Your stock card stays untouched in a drawer, and swapping it back makes the handheld exactly what it was.",
    stills: [{ src: "/apotheca/manual/set-wifi.png", alt: "The SET tab's last rows: the WiFi page, the network, the hotspot, the button test and the controls" }],
    items: [
      "The WiFi page: open the address in any browser to send samples, chord packs and songs over, and download bounces. Apotheca updates itself from there too.",
      "Back up everything that is yours on the card to one file, and restore it. Saved WiFi passwords are never in a backup.",
      "No router around? Turn on HOTSPOT and the handheld makes its own network for your phone to join.",
      "The sound designer: every synth's controls on a computer's big screen, while the handheld makes the sound.",
      "The sound gets a processor core all to itself, and the tracks are worked out side by side on the others.",
      "Panic: L1 + L2 + R1 + R2 kills every sound, whatever is going on.",
      `${facts.themes} colour themes and four text sizes. On its own card, the light around the stick can flash on the beat.`,
    ],
  },
];

export default async function ApothecaPage() {
  const release = (await fetchApothecaRelease()) ?? APOTHECA_RELEASE_FALLBACK;
  const heroPhoto = apothecaPhoto("hero");
  const handsPhoto = apothecaPhoto("hands");
  const cardPhoto = apothecaPhoto("card");
  const iphonePhoto = apothecaPhoto("iphone");
  const screens = stripScreens();
  const clipList = clips();

  const numbers = [
    { value: facts.song.tracks, label: "tracks" },
    { value: facts.song.scenes, label: "scenes" },
    { value: facts.instruments.length, label: "instruments" },
    { value: facts.synthPresets, label: "synth presets" },
    { value: facts.effects.typeCount, label: "effects" },
    { value: facts.drums.synthModels, label: "drum synth models" },
  ];

  return (
    <main className="apo">
      <section className="apo-hero">
        <FadeIn direction="up" delay={50} className="apo-hero__text">
          <Link className="back-link" href="/projects">
            <ArrowLeft size={16} aria-hidden="true" />
            projects
          </Link>
          <span className="eyebrow">the handheld</span>
          <h1 className="project-page__title">apotheca</h1>
          <p className="apo-hero__tagline">
            A handheld DAW for retro gaming devices. Self-contained,
            controller-fast, and free forever, no samples required,
            samples welcome.
          </p>
          <div className="spec-row" aria-label="project specifications">
            <span>alpha</span>
            <span>free and open source</span>
            <span>Anbernic RG40XXV</span>
          </div>
          <div className="project-page__actions">
            <Link className="button button--primary" href={APOTHECA_IMAGE_URL}>
              <Download size={15} aria-hidden="true" />
              download image
            </Link>
            <Link className="button button--ghost" href="/projects/apotheca/manual">
              <BookOpen size={15} aria-hidden="true" />
              interactive manual
            </Link>
          </div>
          <ApothecaBuildNote className="project-page__cta-note apo-hero__note" initial={release} />
        </FadeIn>

        <FadeIn direction="none" delay={150} className="apo-hero__device">
          <HandheldScreen
            photo={heroPhoto}
            still="/apotheca/manual/song.png"
            alt="Apotheca's SONG screen: three tracks across, eight scenes down"
            sizes="(max-width: 960px) calc(100vw - 2rem), 52vw"
            priority
          />
        </FadeIn>
      </section>

      <section className="apo-numbers" aria-label="apotheca in numbers">
        <ul>
          {numbers.map((item) => (
            <li key={item.label}>
              <span className="apo-numbers__value">{n(item.value)}</span>
              <span className="apo-numbers__label">{item.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="content-band apo-screens">
        <FadeIn direction="up">
          <div className="section-heading">
            <span className="eyebrow">the screens</span>
            <h2>what you look at.</h2>
            <p className="section-heading__lead">
              Every screen on this page is drawn by Apotheca itself
              {manual.build ? ` (build ${manual.build})` : ""}. There are {manual.tabs.length} tabs. L2 and R2
              walk between them, and the bar at the bottom always says what the buttons do right where you are.
            </p>
          </div>
        </FadeIn>
        <ScreenStrip screens={screens} label="Apotheca's screens" />
      </section>

      <section className="content-band content-band--dark apo-features" aria-labelledby="apo-features-title">
        <FadeIn direction="up">
          <div className="section-heading">
            <span className="eyebrow">features</span>
            <h2 id="apo-features-title">what&apos;s in it.</h2>
          </div>
        </FadeIn>

        {handsPhoto && (
          <div className="apo-photo apo-photo--wide">
            <Image src={handsPhoto} alt="Apotheca being played on the handheld" fill sizes="(max-width: 960px) calc(100vw - 2rem), 1200px" />
          </div>
        )}

        <div className="apo-groups">
          {groups.map((group, index) => (
            <article className={`apo-group${index % 2 ? " apo-group--flip" : ""}`} key={group.id} id={group.id}>
              <FadeIn direction="up" className="apo-group__text">
                <span className="eyebrow">{group.eyebrow}</span>
                <h3>{group.title}</h3>
                <p className="apo-group__lead">{group.lead}</p>

                {group.id === "instruments" && (
                  <ul className="apo-instruments">
                    {facts.instruments.map((inst) => (
                      <li key={inst.word}>
                        <span className="apo-instruments__name">{inst.name}</span>
                        <span className="apo-instruments__about">{inst.about}</span>
                        <span className="apo-instruments__count">
                          {inst.word === "drums" ? `${facts.drums.kits} kits` : presetsLine(inst.word)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {group.id === "effects" && (
                  <ul className="apo-families">
                    {facts.effects.families.map((family) => (
                      <li key={family.name}>
                        <span className="apo-families__name">{family.name}</span>
                        <span className="apo-families__types">{family.types.join(" · ").toLowerCase()}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {group.items.length > 0 && (
                  <ul className="apo-list">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </FadeIn>
              <FadeIn direction="up" delay={120} className="apo-group__still">
                {group.stills.map((still) => (
                  <span className="screen-frame" key={still.src}>
                    <Image src={still.src} alt={still.alt} width={640} height={480} sizes="(max-width: 960px) calc(100vw - 2rem), 40vw" />
                  </span>
                ))}
              </FadeIn>
            </article>
          ))}
        </div>

        <p className="apo-features__more">
          That is the short version. The <Link href={MANUAL_MD_URL}>full manual</Link> has every button on every screen.
        </p>
      </section>

      <section className="content-band apo-manual">
        <FadeIn direction="up">
          <div className="section-heading">
            <span className="eyebrow">interactive manual</span>
            <h2>try it before you flash anything.</h2>
            <p className="section-heading__lead">
              The interactive manual has every screen. Point at a part and it tells you what it is and which buttons
              work on it. Click it again and you see it being used, with the keys shown under the screen.
            </p>
          </div>
        </FadeIn>
        <ul className="apo-clips">
          {clipList.map((clip) => (
            <li key={clip.id}>
              <FadeIn direction="up">
                <figure>
                  <ClipPlayer mp4={clip.mp4} poster={clip.poster} label={`${clip.title}: ${clip.overview}`} />
                  <figcaption>
                    <strong>{clip.title.toLowerCase()}</strong> {clip.overview}
                  </figcaption>
                </figure>
              </FadeIn>
            </li>
          ))}
        </ul>
        <Link className="button button--primary apo-manual__open" href="/projects/apotheca/manual">
          <BookOpen size={15} aria-hidden="true" />
          open the interactive manual
        </Link>
      </section>

      <section className="content-band apo-get" id="download">
        <div className="apo-get__box">
          <div className="apo-get__text">
            <span className="eyebrow">download</span>
            <h2>free, forever.</h2>
            <p>
              Apotheca is free and open source, and always will be. Etch the
              image to a microSD card and fire it up.
            </p>
            <ol className="apo-steps">
              <li>Download the image. Don&apos;t unzip it.</li>
              <li>Flash it onto a spare microSD card (8 GB or more) with balenaEtcher or Raspberry Pi Imager.</li>
              <li>Put the card in the first slot (TF1) and press power. Your stock card stays in a drawer.</li>
            </ol>
            <div className="project-page__actions">
              <Link className="button button--primary" href={APOTHECA_IMAGE_URL}>
                <Download size={15} aria-hidden="true" />
                download image
              </Link>
              <Link className="button button--ghost" href={RELEASES_URL}>
                <ExternalLink size={15} aria-hidden="true" />
                releases
              </Link>
              <Link className="inline-link" href="/blog/installing-apotheca">
                how to install
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ApothecaBuildNote className="project-page__cta-note" initial={release} />
            <p className="apo-get__small">
              Prefer your stock firmware? It also runs from the Ports menu, and the <Link href="/blog/installing-apotheca">install post</Link> covers
              both. The code is on <Link href={GITHUB_URL}>GitHub</Link>.
            </p>
          </div>
          {cardPhoto ? (
            <div className="apo-photo apo-get__photo">
              <Image src={cardPhoto} alt="A microSD card next to the handheld" fill sizes="(max-width: 960px) calc(100vw - 2rem), 40vw" />
            </div>
          ) : (
            <figure className="apo-get__photo apo-get__splash">
              <span className="screen-frame">
                <Image src="/blog/apotheca/splash.png" alt="Apotheca's start-up picture: the SHAPETAKER APOTHECA mark in a ring of alchemical signs" width={640} height={480} sizes="(max-width: 960px) calc(100vw - 2rem), 36vw" />
              </span>
              <figcaption>What you see when it starts, before the SONG screen.</figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className="content-band apo-iphone" aria-labelledby="apo-iphone-title">
        <div className="apo-iphone__strip">
          <Smartphone size={26} aria-hidden="true" className="apo-iphone__icon" />
          <div>
            <span className="eyebrow">in progress</span>
            <h2 id="apo-iphone-title">apotheca on the iPhone.</h2>
            <p>
              The same app on an iPhone, played on a Backbone controller. The shared code is built and tested on my desk
              and GitHub&apos;s Mac builds the app, but it hasn&apos;t run on a real phone yet. More here when it does.
            </p>
          </div>
          {iphonePhoto && (
            <div className="apo-photo apo-iphone__photo">
              <Image src={iphonePhoto} alt="Apotheca on an iPhone in a Backbone controller" fill sizes="(max-width: 960px) calc(100vw - 2rem), 30vw" />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
