# Riff Gym

A free practice app for guitar and bass at `/projects/riff-gym`: a step by step path for guitar (107 steps) and
bass (61 steps), six whole songs, drills, licks from easy to jazz and tapping, a tuner, a scale trainer, chord practice with next-chord ideas, a backing band, and drills made from your own tabs.
It was built in a Claude chat in December 2026 and moved here so the rest of the work happens in this repo.
**These files are now the source of truth.** Don't regenerate them from the chat version.

## Where things are

| Path | What it is |
| --- | --- |
| `src/app/projects/riff-gym/page.tsx` | The page |
| `src/components/riff-gym/RiffGym.tsx` | Loads the app in the browser, shuts it down on leaving the page |
| `src/components/riff-gym/engine.js` | The app: drills, path, scales, chords, sound, drawing. Plain JavaScript |
| `src/components/riff-gym/more.js` | More drills, licks and steps. **Add new ones here.** Drills say their level, licks their group, steps the step they follow |
| `src/components/riff-gym/songs.js` | The songs: rhythm, lead and bass parts, chords, sections, band feel. The top of the file explains the notation |
| `src/components/riff-gym/engine.d.ts` | Types for `mountRiffGym()` and the account storage hook |
| `src/components/riff-gym/markup.ts` | The HTML. The engine finds parts by `id`, so keep the ids |
| `src/components/riff-gym/riff-gym.css` | Styles, all scoped under `.riff-gym` |
| `public/riff-gym/sounds/<voice>/<midi note>.mp3` | Recordings: clean, acoustic, dist, bass, ep |
| `src/components/riff-gym/recordings.js` | Which of shapetaker's own notes exist. Written by the cutting script, don't edit by hand |
| `scripts/cut-riff-gym.mjs` | Cuts long recordings into single notes, checks them, and installs them |
| `scripts/test-riff-gym.mjs` | Browser test (60 checks), in Chromium or Safari's engine |
| `scripts/test-riff-gym-songs.mjs` | The same for the songs and their player (15 checks). Can run at the same time |
| `public/riff-gym/practice.webp` | The picture on `/projects`: a capture of the A blues scale playing |

Useful places in `engine.js`: `PATH`/`PATHB` (the steps for guitar and bass), `hear`/`tlisten` (the tuner), `lk` (licks), `phrase` (lick notation: bends, slides, vibrato, rests, `t` taps, `%3`/`%2`/`%4` change the grid), `swing` and `feel` (exercises that swing with the band), `STY` (band styles), `PR` (progressions to improvise over), `J` (exercises in parts), `readTab` (pasted tabs), `near`/`wanted` (which recorded note to use), `merge` (combining saved progress), `mk` (drills), `songDrill` (one part of a song, plus what the others play), `seek`/`jump` (moving around in a song), `songNow` (chords now and next), `SC` (scales), `OC`/`MV` (chord shapes),
`nextChords` (chord ideas), `voicing` (shapes that suit the chord before), `relOf` (related chords), `bkBeat` (backing band), `kit` (drums), `draw` (moving tab), `neck` (fretboard).
The canvas and the SVG fretboard have their colors in the code, not in the CSS.

The practice panel (`.tr`) is a faceplate like the modules: dark in both themes, so the finger colors always sit on the
same background. Everything around it uses the site's tokens and follows the theme.

## Recording your own sounds

Put the files in `~/Downloads/riff-gym-recordings`, named like `clean-set1-string6.wav` (string 6 is the low E), then:

```bash
node scripts/cut-riff-gym.mjs --check   # listens and reports: level, clipping, noise, tuning, missing notes
node scripts/cut-riff-gym.mjs           # cuts them, matches the loudness, and installs them
```

| Set | What | Frets |
| --- | --- | --- |
| 1, 2, 3 | Down strokes, up strokes, soft down strokes, every string | 0 2 5 8 11 14 17 20 |
| 4 | Palm mutes, strings 6 5 4 | 0 2 5 8 11 |
| 5 | Power chords, ringing and then palm muted | string 6: 0 2 5 8 11, string 5: 2 5 8 |
| 6 | Noises (scrapes, muted strums). Not used by the app yet | |

Notes are recognized by pitch, and the last take of each one is kept. Whatever isn't recorded uses the older sounds, so
one string is enough to try it. The app only downloads the notes an exercise needs. The backing band keeps the older sounds.

## Testing

```bash
npm run dev
node scripts/test-riff-gym.mjs      # in a second terminal
node scripts/test-riff-gym-songs.mjs
BROWSER=webkit node scripts/test-riff-gym.mjs      # the same in Safari's engine
npm run lint && npm run build
```

If Playwright has no browser yet: `npx playwright install chromium webkit`.

## Decided with Josh

- The name is **Riff Gym**. "shapetaker" is always lowercase in text.
- It stays generic: no band songs or band material.
- **Free and open. No sign-up before playing.** Progress saves in the visitor's browser (`localStorage`, key `riff-gym`).
- An optional email box: "Get new drills and shapetaker news."
- Accounts come later, are optional, and only exist to keep progress across devices.
- Keep the four finger colors (index red, middle blue, ring yellow, pinky green). They are how the app teaches.
  Restyle everything else to match the site.
- Lives under projects, with a banner on `/projects` (December 2026).
- The app's name, tabs and section headings are lowercase like the site. Lesson, drill and scale titles keep their
  capitals, because chord names need them (Am is not am).
- Keep it easy to navigate: Start, loop, tempo and what you hear stay visible; everything else goes in the Options drawer.
  Progress charts only show under "start here" and "drills".
- The aim: someone who only uses this app should become a fairly decent player. So there is plenty in every section, the
  whole neck gets used, and each level asks for more than the last.
- Only one section of a list is open at a time (steps, drills, licks). Opening one closes the others.
- Every goal tempo can be changed by the visitor (`goalOf`). Ours is the default. A step on the path keeps its own goal, apart
  from the same drill or lick in the other tabs, and a finished step stays finished.
- After choosing a lesson the page scrolls to its progress line ("0 of 100 steps done"), not to the app's header.
- Ideas after a chord must sound right after *that* chord. For a chord someone wrote, `voicing` builds a playable shape
  near the same hand position that keeps its ringing strings and stays in the key. Test case: 7x0670, Bm(add9,11).
- Finger exercises alone get old. Music comes in between: the path mixes licks in with the drills, and the daily workout
  ends on one. Licks are original phrases, tasteful before fast, with space in them.
- At least ten drills in every section, for guitar and for bass (124 in all).
- Exercises change every few bars (`J`), and the tab shows the name of each part. Later ones should be a real challenge.
- **Loop is off by default** and sits next to Start, not in the drawer. The space bar starts and stops.
- For the playing engine the target is always more features, better sound, and easier to use.
- **Everything in one place**: jazz and advanced playing belong here too, as original phrases and small tunes, explained as
  plainly as the first lesson. Jazz has its own stage near the end of both paths.
- The tuner listens through a microphone or an audio interface, whichever the visitor picks. It never starts by itself, and
  nothing it hears is recorded or sent.
- **Keep it clean.** Josh has asked for this three times. Only Start and the thing that is chosen get a solid shape; switches are a
  lamp and a word; instrument, tuning and left-handed live in one drawer; anything used now and then goes under Options.
  Above the tab there is one line only: Start and loop on the left, the speed and goal on the right, with air around it. What you
  hear sits below the neck.
  A new feature should not add a new row to look at if it can replace one.
- Songs are original, start at full speed so people hear them first, and change speed without stopping. A part of a song that is
  picked loops by itself. A song is only rated when it was played whole, all of it at one speed.
- Instructions stay in plain words. No sheet music, little theory.

## Next steps, in order

Done: the restyle, the banner on `/projects`, the privacy note at the bottom of the app.

1. **More songs**, once Josh has said which of the first six feel good to play.
2. **Try it on a real iPhone**, with the silent switch on, and after locking the phone in the middle of a drill.
3. **Email box, last.** Kit's free plan was the suggestion; check its current terms first. The disabled "get notified"
   button on `/projects/patch-base` could use the same list. The checkbox for news must be separate from any account, and
   unticked. The privacy note must then say what is collected and how to get removed.
4. **Later, accounts.** `mountRiffGym(root, { store })` already merges saved progress with the browser's. A store needs
   only `load()` and `save(id, data)`. The site is on Cloudflare, so compare Cloudflare D1 with Supabase before choosing.

## Good to know

- This repo is public. API keys belong in Cloudflare's secrets, never in the code.
- US marketing email needs a real postal address and a working opt-out, honored within 10 business days (CAN-SPAM).
- Recordings: FluidR3 GM soundfont by Frank Wen, via midi-js-soundfonts, CC BY 3.0, trimmed and retuned.
  **Keep the credit at the bottom of the page.** The drums are synthesized in `kit()`, so they carry no license.
- Safari can erase a site's saved data after about a week without a visit, so progress there is not safe for good until
  there are accounts. People can save it to a file and load it again; the privacy note says so.
- On phones the app asks for "playback" audio, so the silent switch should not mute it, and keeps the screen on while a
  drill plays.
- When adding songs, drills, licks or steps, update the counts in `scripts/test-riff-gym.mjs` and `RIFF_GYM_NUMBERS`.
- Not checked yet: how it sounds to a human ear, a real iPhone, the tuner with a real microphone or interface, screen readers, and a trademark search for the name.
- Progress made in the Claude version does not carry over to the site.
