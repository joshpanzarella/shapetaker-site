// Cuts guitar and bass recordings for Riff Gym into single notes and lists them for the app.
//   node scripts/cut-riff-gym.mjs              reads ~/Downloads/riff-gym-recordings
//   node scripts/cut-riff-gym.mjs --check      only listens and reports, writes nothing
//   node scripts/cut-riff-gym.mjs --in DIR --out DIR --list FILE
// File names: clean-set1-string6.wav (sound, set, string; string 6 is the low E). Sets 4 and 5 may be one file for all strings.
// Every note is recognized by its pitch, so the order and extra takes don't matter: the last take of a note is kept.
// Needs ffmpeg.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? fallback : process.argv[i + 1];
};
const checkOnly = process.argv.includes("--check");
const root = new URL("..", import.meta.url).pathname;
const from = arg("in", join(homedir(), "Downloads/riff-gym-recordings"));
const out = arg("out", join(root, "public/riff-gym/sounds"));
const list = arg("list", join(root, "src/components/riff-gym/recordings.js"));

const RATE = 44100;
const TARGET = -16.4; // dB over the first half second, the level of the sounds already in the app
const OPEN = { guitar: { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, bass: { 4: 28, 3: 33, 2: 38, 1: 43 } };
const FRETS = [0, 2, 5, 8, 11, 14, 17, 20];
const SETS = { 1: "down", 2: "up", 3: "soft", 4: "mute", 5: "power" };
const POWER = { 6: [0, 2, 5, 8, 11], 5: [2, 5, 8] };
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
const rms = (y, a, b) => {
  let s = 0;
  for (let i = a; i < b; i++) s += y[i] * y[i];
  return Math.sqrt(s / Math.max(1, b - a));
};
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

if (!existsSync(from)) {
  console.error(`No folder at ${from}`);
  process.exit(1);
}

const read = (file) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"], {
    maxBuffer: 2 ** 30,
  });
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength - (raw.byteLength % 4)));
};

// loud stretches with quiet around them
const split = (y) => {
  const hop = Math.round(RATE / 100);
  const lv = [];
  for (let i = 0; i + hop <= y.length; i += hop) lv.push(rms(y, i, i + hop));
  const sorted = [...lv].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.08)] ?? 0;
  const top = sorted[Math.floor(sorted.length * 0.98)] ?? 0;
  const on = Math.max(floor * 5, top * 0.06);
  const off = Math.max(floor * 2.2, top * 0.012);
  const found = [];
  for (let i = 0; i < lv.length; i++) {
    if (lv[i] < on) continue;
    let end = i;
    let quiet = 0;
    while (end < lv.length && quiet < 12) quiet = lv[end++] < off ? quiet + 1 : 0;
    // walk back to where the pick meets the string
    let a = i * hop;
    let peak = 0;
    for (let k = a; k < Math.min(y.length, a + 6 * hop); k++) peak = Math.max(peak, Math.abs(y[k]));
    a = Math.max(0, a - 2 * hop);
    while (a < y.length && Math.abs(y[a]) < Math.max(peak * 0.05, floor * 4)) a++;
    found.push({ a, z: (end - quiet) * hop, peak });
    i = end;
  }
  const loud = median(found.map((f) => f.peak)) ?? 0;
  return { floor, notes: found.filter((f) => f.peak > loud * 0.2 && f.z - f.a > RATE * 0.05) };
};

// how strongly the sound repeats at the period of a given note, from 0 to 1
const fits = (y, a, midi, size = 4096) => {
  const p = RATE / (440 * 2 ** ((midi - 69) / 12));
  let best = 0;
  let at = 0;
  for (let l = Math.floor(p * 0.965); l <= Math.ceil(p * 1.035); l++) {
    let c = 0;
    let e = 0;
    let f = 0;
    for (let i = a; i < a + size && i + l < y.length; i++) {
      c += y[i] * y[i + l];
      e += y[i] * y[i];
      f += y[i + l] * y[i + l];
    }
    const v = c / (Math.sqrt(e * f) + 1e-12);
    if (v > best) {
      best = v;
      at = l;
    }
  }
  return { v: best, cents: at ? 1200 * Math.log2(p / at) : 0 };
};
// of the notes it could be, the highest one that fits nearly as well as the best (an octave below always fits too)
const which = (y, note, options, low) => {
  const len = note.z - note.a;
  const a = note.a + Math.round(Math.min(len * 0.25, RATE * 0.15));
  const size = Math.min(4096, Math.max(1500, Math.round(len * 0.5)));
  const all = options.map((o) => ({ ...o, ...fits(y, a, o.midi - (low ? 12 : 0), size) }));
  const top = Math.max(...all.map((o) => o.v));
  return all.filter((o) => o.v > top - 0.06 && o.v > 0.5).sort((x, z) => z.midi - x.midi)[0];
};

const takes = {};
const notesFor = [];
const files = readdirSync(from).filter((f) => /\.(wav|aiff?|flac)$/i.test(f)).sort();
if (!files.length) console.log(`No recordings in ${from} yet.`);
for (const file of files) {
  const m = file.toLowerCase().match(/^(clean|dist(?:orted|ortion)?|acoustic|bass)[-_ ]*set[-_ ]?(\d)(?:[-_ ]*string[-_ ]?(\d))?/);
  if (!m) {
    console.log(`SKIP  ${file}: name it like clean-set1-string6.wav`);
    continue;
  }
  const voice = m[1].startsWith("dist") ? "dist" : m[1];
  const set = SETS[m[2]];
  if (!set) {
    console.log(`LATER ${file}: set 6 (noises) is kept for later, nothing cut`);
    continue;
  }
  const open = OPEN[voice === "bass" ? "bass" : "guitar"];
  // thickest string first, the order they are played in
  const strings = m[3] ? [+m[3]] : Object.keys(open).map(Number).sort((a, b) => b - a).slice(0, set === "mute" ? 3 : 6);
  const options = [];
  for (const s of strings) {
    if (!open[s]) continue;
    const frets = set === "power" ? POWER[s] ?? [] : set === "mute" ? FRETS.slice(0, 5) : FRETS;
    for (const f of frets) options.push({ s, f, midi: open[s] + f });
  }
  const y = read(join(from, file));
  const { floor, notes } = split(y);
  let clipped = 0;
  for (const v of y) if (Math.abs(v) >= 0.999) clipped++;
  const got = {};
  let unsure = 0;
  let off = 0;
  // several strings in one file share pitches; the recording order (thick to thin, low to high) settles those
  let order = -1;
  for (const n of notes) {
    const o = which(y, n, options, set === "power");
    if (!o) {
      unsure++;
      continue;
    }
    const same = options.map((x, i) => [x, i]).filter(([x]) => x.midi === o.midi);
    const [x, i] = same.find(([, k]) => k >= order) ?? same.at(-1);
    order = i;
    off = Math.max(off, Math.abs(o.cents));
    const kind = set === "power" && (n.z - n.a) / RATE < 0.9 ? "powermute" : set;
    got[`${kind}-${x.s}-${x.f}`] = { y, ...n, voice, kind, s: x.s, f: x.f };
  }
  const all = (takes[voice] ??= {});
  Object.assign(all, got);
  const want = (set === "power" ? ["power", "powermute"] : [set]).flatMap((k) => options.map((o) => `${k}-${o.s}-${o.f}`));
  const missing = want.filter((k) => !got[k]).map((k) => k.replace(/^(\w+)-(\d+)-(\d+)$/, "$1 string $2 fret $3"));
  const peak = Math.max(0, ...notes.map((n) => n.peak));
  const quiet = db(floor) - db(peak);
  const bad = [
    clipped > 3 && `it clips (${clipped} samples at full level): turn the input down and record it again`,
    db(peak) < -30 && `it's very quiet (peak ${db(peak).toFixed(0)} dB): turn the input up`,
    quiet > -45 && `background noise is only ${(-quiet).toFixed(0)} dB below the notes`,
    off > 20 && `a note is ${off.toFixed(0)} cents out of tune: check the tuning`,
    missing.length && `missing: ${missing.join(", ")}`,
    unsure && `${unsure} sound${unsure === 1 ? "" : "s"} it couldn't recognize`,
  ].filter(Boolean);
  console.log(
    `${bad.length ? "LOOK " : "GOOD "} ${file}: ${Object.keys(got).length} of ${want.length} notes from ${notes.length} takes, peak ${db(peak).toFixed(1)} dB, noise ${db(floor).toFixed(0)} dB`,
  );
  bad.forEach((b) => console.log(`      ${b}`));
  notesFor.push(...bad);
}

if (!checkOnly && Object.keys(takes).length) {
  const temp = mkdtempSync(join(tmpdir(), "riff-gym-"));
  const REC = {};
  for (const voice in takes) {
    const all = Object.values(takes[voice]);
    const dir = join(out, `own-${voice}`);
    // one gain for the whole sound, so soft strokes stay softer than hard ones
    const ref = all.filter((t) => t.kind === "down");
    const level = median((ref.length ? ref : all).map((t) => db(rms(t.y, t.a, Math.min(t.z, t.a + RATE / 2)))));
    const loudest = Math.max(...all.map((t) => t.peak));
    const gain = Math.min(10 ** ((TARGET - level) / 20), 0.97 / loudest);
    mkdirSync(dir, { recursive: true });
    REC[voice] = {};
    for (const t of all) {
      const lead = Math.round(RATE * 0.003);
      const a = Math.max(0, t.a - lead);
      const n = Math.min(t.y.length - a, Math.round(RATE * (/mute/.test(t.kind) ? 0.9 : 2.7)), t.z - a + Math.round(RATE * 0.05));
      const cut = new Float32Array(n);
      const fade = Math.min(n, Math.round(RATE * 0.08));
      for (let i = 0; i < n; i++) cut[i] = t.y[a + i] * gain * Math.min(1, (n - i) / fade) * Math.min(1, (i + 1) / (lead / 2));
      const raw = join(temp, "note.f32");
      writeFileSync(raw, Buffer.from(cut.buffer));
      execFileSync("ffmpeg", [
        "-v", "error", "-y", "-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", raw,
        "-c:a", "libmp3lame", "-b:a", "96k", join(dir, `${t.kind}-${t.s}-${t.f}.mp3`),
      ]);
      ((REC[voice][t.kind] ??= {})[t.s] ??= []).push(t.f);
    }
    for (const kind in REC[voice]) for (const s in REC[voice][kind]) REC[voice][kind][s].sort((a, b) => a - b);
    console.log(`CUT   ${voice}: ${all.length} notes into ${dir} (level ${db(gain) > 0 ? "+" : ""}${db(gain).toFixed(1)} dB)`);
  }
  rmSync(temp, { recursive: true });
  // sounds without recordings this time keep what they had
  const before = existsSync(list) ? readFileSync(list, "utf8").match(/export const REC = ([\s\S]*);\n/) : null;
  const merged = { ...(before ? JSON.parse(before[1]) : {}), ...REC };
  writeFileSync(
    list,
    `// Written by scripts/cut-riff-gym.mjs. Which notes were recorded: sound > kind of stroke > string (6 = low E) > frets.\n` +
      `// Files: public/riff-gym/sounds/own-<sound>/<kind>-<string>-<fret>.mp3. Anything not listed uses the older sounds.\n` +
      `export const REC = ${JSON.stringify(merged, null, 2)};\n`,
  );
}
process.exitCode = notesFor.length ? 2 : 0;
