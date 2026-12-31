// Whole songs for Riff Gym. All of them are original: no band songs in here.
// Same notation as the licks (see phrase in engine.js), plus m = palm mute. Every song has a rhythm part (r), a lead part (l)
// and a bass part (b). Each section says its chords, one a bar, and the feel of the band. A chord such as E5=m is shown as E5
// and played by the band as minor. order lists the sections as played; an empty name belongs to the section before it.
// Feels: the band styles, plus none (no band), drums (no keys), stop (one hit on beat 1) and end (the last chord rings).

const by = (shape) => shape.split("+");
const root = (shape) => by(shape)[0];
const top = (shape, n = 3) => by(shape).slice(-n).join("+");
const times = (t, n) => Array(n).fill(t).join(" ");
const rest = (units) => `r*${units}`;
// a pattern, one character for each step of the grid: - holds the step before, . is a rest, the rest comes from the map
const grid = (pat, map) =>
  pat.match(/[^-]-*/g).map((x) => {
    const t = x[0] === "." ? "r" : map[x[0]];
    return x.length > 1 ? `${t}*${x.length}` : t;
  }).join(" ");
// D strums everything, U the thin strings, B is only the bass note, C the rest of the chord, x a muted scratch
const comp = (shape, pat) =>
  grid(pat, { D: shape, U: top(shape), B: root(shape), C: by(shape).slice(1).join("+"), x: top(shape) + "m" });
// one string at a time
const roll = (shape, strings, len = 1) =>
  [...strings].map((s) => by(shape).find((n) => n[0] === s) + (len > 1 ? `*${len}` : "")).join(" ");
const each = (chords, f) => chords.split(" ").map((c, i) => f(c.split("=")[0], i)).join(" ");

// ---- First light: open chords in G
const FL = {
  G: "6/3.2+5/2.1+4/0.0+3/0.0+2/0.0+1/3.3",
  C: "5/3.3+4/2.2+3/0.0+2/1.1+1/0.0",
  D: "4/0.0+3/2.1+2/3.3+1/2.2",
  Em: "6/0.0+5/2.2+4/2.3+3/0.0+2/0.0+1/0.0",
};
const flRoll = { G: "64321234", C: "54321234", D: "43213213", Em: "64321234" };
const flBass = {
  G: { R: "4/3.2", V: "3/5.4" },
  C: { R: "3/3.2", V: "2/5.4" },
  D: { R: "3/5.2", V: "2/7.4" },
  Em: { R: "4/0.0", V: "3/2.2" },
};
const flv = "G G C G Em C D D", flc = "C G D Em C G D D", flb = "Em C G D Em C D D", fli = "G C G D";

// ---- Cold coffee: a shuffle in A, three steps a beat
const CF = { A7: "5/0.0+4/2.2+3/0.0+2/2.3+1/0.0", D7: "4/0.0+3/2.2+2/1.1+1/2.3", E7: "6/0.0+5/2.2+4/0.0+3/1.1+2/0.0+1/0.0" };
const cfS = { A7: 5, D7: 4, E7: 6 };
const boogie = (c) => {
  const s = cfS[c], a = `${s}/0.0+${s - 1}/2.1`, b = `${s}/0.0+${s - 1}/4.3`;
  return times(`${a}*2 ${a} ${b}*2 ${b}`, 2);
};
const cfWalk = {
  A7: "4/5.2*3 3/4.1*3 3/7.4*3 2/4.1*3",
  D7: "3/5.2*3 2/4.1*3 2/7.4*3 1/4.1*3",
  E7: "3/7.2*3 2/6.1*3 2/9.4*3 1/6.1*3",
};
const twelve = "A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7", eight = "D7 D7 A7 A7 E7 D7 A7 E7";
const cfCall = "r*3 3/5.1*2 3/6.2h 2/5.1*3 4/7.3*3";
const cfTail = [
  "r*3 3/5.1*2 3/7.3 2/7.3*3 1/5.1*3", "2/7.3*2 2/5.1 3/7.3*3 r*6", cfCall, "3/7.3*2 3/5.1 4/7.3*6 r*3",
  "3/7.3*3 2/5.1*3 3/7.3*3 r*3", "3/7.3*3 3/5.1*3 4/7.3*3 r*3", cfCall, "5/7.3*6 r*6",
].join(" ");
const cfTurn = "1/12.4*3 1/10.2*3 2/12.4*3 2/9.1*3 2/10.1*3 3/11.2*3 4/12.4*3 r*3";

// ---- Rust and neon: power chords and palm mutes in E minor
const RN = {
  E5: "6/0.0+5/2.1+4/2.1", G5: "6/3.1+5/5.3+4/5.4", A5: "5/0.0+4/2.1+3/2.1", C5: "5/3.1+4/5.3+3/5.4", D5: "5/5.1+4/7.3+3/7.4",
};
const rnRiff = [
  "6/0.0m 6/0.0m 6/3.3 6/0.0m 5/2.2*2 5/0.0 6/3.3", "6/0.0m 6/0.0m 6/3.3 6/0.0m 5/0.0 5/1.1 5/2.2*2",
  "5/3.3m 5/3.3m 5/3.3 5/3.3m 4/2.2*2 5/3.3*2", "4/0.0m 4/0.0m 4/0.0 4/0.0m 4/4.4 4/2.2 4/0.0*2",
].join(" ");
const rnBase = [
  "4/0.0 4/0.0 4/3.3 4/0.0 3/2.2*2 3/0.0 4/3.3", "4/0.0 4/0.0 4/3.3 4/0.0 3/0.0 3/1.1 3/2.2*2",
  "3/3.3 3/3.3 3/3.3 3/3.3 2/2.2*2 3/3.3*2", "2/0.0 2/0.0 2/0.0 2/0.0 2/4.4 2/2.2 2/0.0*2",
].join(" ");
const rnB = { E5: "4/0.0", G5: "4/3.2", A5: "3/0.0", C5: "3/3.2", D5: "3/5.4" };
const rnr = "E5=m E5=m C5= D5=", rnp = "A5=m C5= D5= D5=", rnc = "E5=m C5= G5= D5= E5=m C5= G5= D5=", rns = "E5=m E5=m C5= C5= G5= G5= D5= D5=";
const rnPump = (c) => {
  const s = RN[c], r = root(s) + "m";
  return `${s}*2 ${times(r, 4)} ${s}*2`;
};

// ---- Loose change: sixteenth-note funk in E
const LC = {
  Em7: "5/7.1+4/9.3+3/7.1+2/8.2", A7: "4/5.1+3/6.2+2/5.1+1/5.1", Cmaj7: "5/3.1+4/5.3+3/4.2+2/5.4",
  Bm7: "5/2.1+4/4.3+3/2.1+2/3.2", Am7: "6/5.1+4/5.1+3/5.1+2/5.1", B7: "5/2.1+4/4.3+3/2.1+2/4.4",
};
const lcB = {
  Cmaj7: { R: "3/3.1", V: "2/5.3", O: "1/5.4" }, Bm7: { R: "3/2.1", V: "2/4.3", O: "1/4.4" }, B7: { R: "3/2.1", V: "2/4.3", O: "1/4.4" },
  Am7: { R: "4/5.1", V: "3/7.3", O: "2/7.4" }, Em7: { R: "3/7.1", V: "2/9.3", O: "1/9.4" },
};
const lcGroove = {
  Em7: "4/0.0*3 4/0.0 r*4 2/0.0 2/2.2 r*2 4/3.3*2 3/2.2*2", A7: "3/0.0*3 3/0.0 r*4 1/0.0 1/2.2 r*2 3/4.4*2 3/2.2*2",
};
const lcv = "Em7 A7 Em7 A7 Em7 A7 Em7 A7", lcc = "Cmaj7 Bm7 Em7 Em7 Cmaj7 Bm7 Am7 B7";

// ---- Velvet hour: a bossa in A minor
const VH = {
  Am7: "6/5.2+4/5.3+3/5.3+2/5.3", Dm7: "5/5.1+4/7.3+3/5.1+2/6.2", G7: "6/3.1+4/3.1+3/4.2+2/3.1", Cmaj7: "5/3.1+4/5.3+3/4.2+2/5.4",
  Fmaj7: "6/1.1+4/2.3+3/2.4+2/1.1", "Bm7♭5": "5/2.1+4/3.2+3/2.1+2/3.3", E7: "6/0.0+4/0.0+3/1.1+2/0.0", A7: "5/0.0+4/2.2+3/0.0+2/2.3",
};
const vhB = {
  Am7: { R: "4/5.1", V: "3/7.3" }, Dm7: { R: "3/5.1", V: "2/7.3" }, G7: { R: "4/3.1", V: "3/5.3" }, Cmaj7: { R: "3/3.1", V: "2/5.3" },
  Fmaj7: { R: "4/1.1", V: "3/3.3" }, "Bm7♭5": { R: "3/2.1", V: "2/3.2" }, E7: { R: "4/0.0", V: "3/2.2" }, A7: { R: "4/5.1", V: "3/7.3" },
};
const vha = "Am7 Am7 Dm7 G7 Cmaj7 Fmaj7 Bm7♭5 E7", vhz = "Am7 Am7 Dm7 G7 Cmaj7 E7 Am7 Am7", vhb = "Dm7 G7 Cmaj7 Fmaj7 Bm7♭5 E7 Am7 A7";
const vhTune = "2/5.1*3 1/5.1 1/8.4*4 1/7.3*3 1/5.1 2/5.1*4 2/6.2*3 1/5.1 1/8.4*4 1/7.3*3 1/5.1 2/8.4*4 2/8.4*3 2/5.1 1/7.3*4";
const vhr = (c) => comp(VH[c], "B-C.BC.C"), vhl = (c) => grid("R--VV--R", vhB[c]);

// ---- Black lantern: gallops, taps and a long solo in E minor
const BL = {
  ...RN, B5: "5/2.1+4/4.3+3/4.4",
  Em: "6/0.0+5/2.2+4/2.3+3/0.0+2/0.0+1/0.0", C: "5/3.3+4/2.2+3/0.0+2/1.1+1/0.0", Am: "5/0.0+4/2.2+3/2.3+2/1.1+1/0.0",
  B7: "5/2.2+4/1.1+3/2.3+2/0.0+1/2.4",
};
const gal = (n) => `${n}m*2 ${n}m ${n}m`;
const blRiff = (c, i) =>
  c === "E5"
    ? `${times(gal("6/0.0"), 2)} ${i % 2 ? "5/2.2*2 5/1.1*2 5/0.0*2 6/3.3*2" : "6/3.3*2 6/2.2*2 6/0.0*4"}`
    : `${times(gal(root(BL[c])), 2)} ${BL[c]}*4 ${BL[c]}*4`;
const blB = { ...rnB, B5: "3/2.1", Em: "4/0.0", C: "3/3.2", Am: "3/0.0", B7: "3/2.1" };
const blb = (pat) => (c) => grid(pat, { R: blB[c] });
const bli = "Em C Am B7", blf = "E5=m E5=m C5= D5=", blv = "E5=m E5=m C5= D5= E5=m E5=m C5= B5=", blc = "E5=m C5= G5= D5= E5=m C5= A5=m B5=",
  bls = "E5=m E5=m C5= D5= A5=m A5=m B5= B5=";
const tap = (a, b, c) => times(`1/${a}.2t 1/${b}.4p 1/${c}.1p 1/${b}.4h`, 4);

export const SONGS = [
  {
    id: "first", name: "First light", level: "Easy", bpm: 84, grid: 0.5, key: 7, voice: { r: "acoustic", l: "clean" }, shapes: FL,
    about: "Four open chords, picked in the verses and strummed in the choruses.",
    tips: {
      r: ["Hold the whole chord while you pick, so the notes run together.", "In the chorus your arm never stops. It just misses the strings on the gaps."],
      l: ["It’s all in the first three frets. Let the open strings ring.", "Sing it once before you play it."],
      b: ["Long notes. Hold each one until the next.", "Get louder in the chorus and drop back for the verse."],
    },
    order: [["Intro", "i"], ["Verse 1", "v"], ["Chorus 1", "c"], ["Verse 2", "v"], ["Chorus 2", "c"], ["Bridge", "b"], ["Last chorus", "c"], ["Outro", "i"], ["", "e"]],
    parts: {
      i: { ch: fli, sty: "none", r: each(fli, (c) => roll(FL[c], flRoll[c])), l: rest(32), b: each(fli, (c) => `${flBass[c].R}*8`) },
      v: {
        ch: flv, sty: "ball", r: each(flv, (c) => roll(FL[c], flRoll[c])), b: each(flv, (c) => grid("R---V---", flBass[c])),
        l: "2/0.0*2 2/0.0 2/3.3 2/0.0*4 3/2.2 2/0.0 3/0.0*2 4/0.0*4 1/0.0*2 1/0.0 2/3.3 2/1.1*4 2/1.1 2/0.0 3/2.2*2 3/0.0*4 2/0.0*2 2/0.0 2/3.3 1/0.0*4 1/3.4*2 1/0.0*2 2/1.1*4 3/2.2*2 3/2.2 2/0.0 2/3.3*4 1/2.2*2 2/3.3*2 3/2.2*2 r*2",
      },
      c: {
        ch: flc, sty: "rock", r: each(flc, (c) => comp(FL[c], "D-DU-UDU")), b: each(flc, (c) => grid("R-R-R-RV", flBass[c])),
        l: "1/3.4*3 1/0.0 1/0.0*4 2/3.3*3 2/0.0 2/0.0*4 3/2.2*2 2/3.3*2 1/2.2*4 1/3.4*2 1/2.2 1/0.0 2/0.0*4 1/3.4*3 1/0.0 1/0.0*4 2/3.3*2 1/0.0 2/3.3 2/0.0*4 2/3.3*2 1/0.0*2 1/2.2*4 1/0.0*2 2/3.3*2 3/2.2*4",
      },
      b: {
        ch: flb, sty: "ball", r: each(flb, (c) => comp(FL[c], "D---D-DU")), b: each(flb, (c) => grid("R-----V-", flBass[c])),
        l: "1/0.0*4 2/0.0*4 2/1.1*2 2/3.3*2 1/0.0*4 2/3.3*4 2/0.0*4 3/2.2*6 r*2 1/0.0*2 1/2.2*2 1/3.4*4 1/3.4*2 1/0.0*2 2/1.1*4 2/3.3 1/0.0 1/2.2*2 1/2.2*4 1/2.2 1/0.0 2/3.3*2 3/2.2*2 4/4.4*2",
      },
      e: { ch: "G", sty: "end", r: `${FL.G}*8`, l: "3/0.0*8", b: "4/3.2*8" },
    },
  },
  {
    id: "coffee", name: "Cold coffee", level: "Easy to medium", bpm: 100, grid: 1 / 3, key: 9, voice: { r: "dist", l: "dist" }, shapes: CF,
    about: "A twelve-bar shuffle. Learn this and you know the shape of a thousand others.",
    tips: {
      r: ["Long, short, long, short. Lock in with the hi-hat.", "In the stops, hit it once and get out of the way."],
      l: ["The same call comes back all the time. Play it like you mean it each time.", "The stops are yours. The whole band is waiting for you."],
      b: ["Four even steps a bar. You are the floor everyone stands on.", "Say the chord’s name as you land on beat 1."],
    },
    order: [["Intro", "i"], ["Tune", "t"], ["Solo", "s"], ["Stops", "x"], ["", "y"], ["Tune again", "t"], ["", "e"]],
    parts: {
      i: { ch: "E7 D7 A7 E7", sty: "shuf", r: each("E7 D7 A7 E7", boogie), l: `${cfTurn} ${cfCall} 5/7.3*6 r*6`, b: each("E7 D7 A7 E7", (c) => cfWalk[c]) },
      t: {
        ch: twelve, sty: "shuf", r: each(twelve, boogie), b: each(twelve, (c) => cfWalk[c]),
        l: `${cfCall} r*3 3/5.1*2 3/7.3 2/7.3*3 3/7.3*3 r*3 3/5.1*2 3/6.2h 2/5.1*3 1/5.1*3 2/8.4*2 2/5.1 3/7.3*2 3/5.1 4/7.3*6 ${cfTail}`,
      },
      s: {
        ch: twelve, sty: "shuf", r: each(twelve, boogie), b: each(twelve, (c) => cfWalk[c]),
        l: "2/8.4b*3 1/5.1*3 2/8.4*2 2/5.1 3/7.3*2 3/5.1 4/7.3*3 r*3 3/5.1*2 3/7.3 2/7.3*3 2/8.4b*3 1/5.1*3 1/8.4c*3 1/5.1*3 2/8.4*2 2/5.1 3/6.2*3 4/7.3*6 1/10.1*3 2/12.3*3 2/10.1*3 3/11.2*3 2/10.1*2 2/13.4 2/10.1*3 3/11.2*3 r*3 1/9.1*3 2/10.2*3 1/9.1*3 1/12.4*3 1/12.4v*6 r*6 " +
          `${cfTurn} 2/5.1*2 2/8.4 1/5.1*3 2/8.4*2 2/5.1 3/6.2*3 2/5.1*3 3/7.3*3 2/5.1*6`,
      },
      x: {
        ch: "A7 A7 A7 A7", sty: "stop", r: times(`${CF.A7}*2 r*10`, 4), b: times("4/5.2*3 r*9", 4),
        l: "r*3 2/5.1*2 2/8.4 1/5.1*3 1/8.4c*3 r*3 1/5.1*2 2/8.4 2/5.1*3 3/7.3*2 3/5.1 r*3 4/7.3*2 3/5.1 3/6.2*3 2/5.1*3 r*3 2/8.4b*3 1/5.1v*6",
      },
      y: { ch: eight, sty: "shuf", r: each(eight, boogie), b: each(eight, (c) => cfWalk[c]), l: cfTail },
      e: { ch: "A7", sty: "end", r: `${CF.A7}*12`, l: "3/6.2+2/5.1*12", b: "4/5.2*12" },
    },
  },
  {
    id: "rust", name: "Rust and neon", level: "Medium", bpm: 122, grid: 0.5, key: 4, voice: { r: "dist", l: "dist" }, shapes: RN,
    about: "A palm-muted riff, a chorus that opens up, and a solo you can sing.",
    tips: {
      r: ["Rest the side of your hand by the bridge for the muted notes. Lift it for the chorus.", "Down strokes give the riff its weight."],
      l: ["Leave the gaps in the verse alone. The riff is talking.", "The solo starts with a bend up to the note the ear is waiting for."],
      b: ["You double the riff, so play it exactly together with the guitar.", "Even eighths in the chorus, all the same volume."],
    },
    order: [["Intro", "i"], ["Verse 1", "v"], ["Build 1", "p"], ["Chorus 1", "c"], ["Verse 2", "v"], ["Build 2", "p"], ["Chorus 2", "c"], ["Breakdown", "k"], ["Solo", "s"], ["Last chorus", "c"], ["Outro", "i"], ["", "e"]],
    parts: {
      i: { ch: rnr, sty: "rock", r: rnRiff, l: rest(32), b: rnBase },
      k: { ch: rnr, sty: "none", r: rnRiff, l: rest(32), b: each(rnr, (c) => `${rnB[c]}*8`) },
      v: {
        ch: `${rnr} ${rnr}`, sty: "rock", r: `${rnRiff} ${rnRiff}`, b: `${rnBase} ${rnBase}`,
        l: "3/9.3*3 2/8.2 3/9.3*4 3/7.1 3/9.3 2/8.2*2 3/9.3*2 r*2 2/8.2*3 2/10.4 2/8.2*4 2/10.4*2 2/8.2 3/7.1 3/7.1*2 r*2 3/9.3*3 2/8.2 3/9.3*4 3/9.3 2/8.2 1/7.1*2 2/8.2*2 r*2 1/8.2*3 1/7.1 2/8.2*4 1/10.4*2 1/7.1 2/10.4 2/10.4*2 r*2",
      },
      p: {
        ch: rnp, sty: "rock", r: each(rnp, rnPump), b: each(rnp, (c) => grid("RRRRRRRR", { R: rnB[c] })),
        l: "1/8.2*4 2/10.4*4 1/8.1*4 1/12.4*4 1/10.1*2 1/12.3*2 1/14.4*4 1/14.4*6 r*2",
      },
      c: {
        ch: rnc, sty: "rock", r: each(rnc, (c) => comp(RN[c], "D--D--D-")), b: each(rnc, (c) => grid("RRRRRRRR", { R: rnB[c] })),
        l: "1/12.1*3 1/15.4 1/12.1*4 1/12.1*3 2/13.2 2/13.2*4 2/12.1*3 2/15.4 2/12.1*4 3/14.3*2 2/15.4*2 1/14.3*4 1/15.4*3 1/14.3 1/12.1*4 1/12.1*2 1/15.4*2 1/12.1*4 2/15.4*3 1/12.1 2/15.4*2 2/12.1*2 3/14.3 2/12.1 2/15.4*2 3/14.3*4",
      },
      s: {
        ch: rns, sty: "rock", r: each(rns, rnPump), b: each(rns, (c) => grid("RRRRRRRR", { R: rnB[c] })),
        l: "2/15.4b*3 1/12.1 2/15.4b*2 1/12.1*2 %4 1/15.4 1/12.1p 2/15.4 2/12.1p 1/15.4 1/12.1p 2/15.4 2/12.1p %2 3/14.3*2 3/12.1 3/14.3 2/13.2*2 1/12.1*2 1/15.4*4 1/15.4 1/12.1 2/13.2*2 2/12.1 3/14.3 3/12.1*2 3/12.1 3/14.3 2/12.1*2 2/15.4*4 %4 2/12.1 2/15.4h 2/12.1p 3/14.3 2/12.1 2/15.4h 2/12.1p 3/14.3 %2 3/12.1*4 2/15.2*2 1/14.1*2 1/17.4*2 1/14.1*2 1/17.4v*6 r*2",
      },
      e: { ch: "E5=m", sty: "end", r: `${RN.E5}*8`, l: "2/12.1+1/12.1*8", b: "4/0.0*8" },
    },
  },
  {
    id: "change", name: "Loose change", level: "Medium to hard", bpm: 96, grid: 0.25, key: 4, voice: { r: "clean", l: "clean" }, shapes: LC,
    about: "Funk. Small chords, muted scratches, and one line the whole band plays together.",
    tips: {
      r: ["Your hand swings in sixteenths the whole time. Most of them are only scratches.", "Loosen your fingers for the scratches, but don’t let go of the strings."],
      l: ["Short phrases, then space. That’s where the groove lives.", "In the break everyone plays the same line. Be exactly on it."],
      b: ["The first note of the bar is the most important one. Land on it hard.", "Lift your fingers for the gaps. Short notes make people move."],
    },
    order: [["Intro", "i"], ["Verse 1", "v"], ["Chorus 1", "c"], ["Verse 2", "v"], ["Chorus 2", "c"], ["Break", "k"], ["Solo", "s"], ["Last chorus", "c"], ["Outro", "i"], ["", "e"]],
    parts: {
      i: { ch: "Em7 A7 Em7 A7", sty: "funk", r: each("Em7 A7 Em7 A7", (c) => comp(LC[c], "D-xxD.x-xDx-D.x-")), l: rest(64), b: each("Em7 A7 Em7 A7", (c) => lcGroove[c]) },
      v: {
        ch: lcv, sty: "funk", r: each(lcv, (c) => comp(LC[c], "D-xxD.x-xDx-D.x-")), b: each(lcv, (c) => lcGroove[c]),
        l: `${times("3/9.3*2 3/7.1 3/9.3 2/8.2*4 r*8 r*8 2/10.4*2 2/8.2 2/10.4 1/9.3*4 3/9.3*2 3/7.1 3/9.3 2/8.2*2 2/10.4*2 1/7.1*4 r*4 1/9.3*3 1/7.1 2/10.4*4 r*8", 1)} 3/9.3*2 3/7.1 3/9.3 2/8.2*4 r*8 r*8 2/10.4*2 2/8.2 2/10.4 1/9.3*4 1/10.4*2 1/7.1*2 2/10.4*2 2/8.2*2 3/9.3*4 r*4 4/7.1*2 4/9.3 3/7.1 3/9.3*4 r*8`,
      },
      c: {
        ch: lcc, sty: "funk", r: each(lcc, (c) => comp(LC[c], "D---..xxxD-xD-x-")), b: each(lcc, (c) => grid("R---R-..V-..O-R-", lcB[c])),
        l: "1/7.1*6 2/8.2*2 1/7.1*8 1/10.4*4 1/7.1*4 2/10.4*8 2/8.2*6 3/9.3*2 2/8.2*8 3/9.3*2 3/7.1*2 4/9.3*8 r*4 1/7.1*6 2/8.2*2 1/12.4*8 1/10.4*4 1/7.1*4 1/10.4*8 1/8.2*6 1/7.1*2 2/10.4*8 1/7.1*4 2/10.4*4 2/7.1*8",
      },
      k: {
        ch: "Em7 Em7 Em7 Em7", sty: "drums",
        r: `${times("6/0.0*2 6/3.3 6/0.0 r*2 5/0.0 5/1.1 5/2.2*2 4/0.0*2 5/2.2 5/0.0 6/3.3*2", 3)} 6/0.0*4 r*4 5/2.2*2 5/0.0*2 6/3.3*2 6/2.2*2`,
        l: `${times("4/2.2*2 3/0.0 4/2.2 r*2 3/2.2 3/3.3 2/0.0*2 2/3.4*2 2/0.0 3/2.2 3/0.0*2", 3)} 4/2.2*4 r*4 2/0.0*2 3/2.2*2 3/0.0*2 4/4.4*2`,
        b: `${times("4/0.0*2 4/3.3 4/0.0 r*2 3/0.0 3/1.1 3/2.2*2 2/0.0*2 3/2.2 3/0.0 4/3.3*2", 3)} 4/0.0*4 r*4 3/2.2*2 3/0.0*2 4/3.3*2 4/2.2*2`,
      },
      s: {
        ch: lcv, sty: "funk", r: each(lcv, (c) => comp(LC[c], "D-xxD.x-xDx-D.x-")), b: each(lcv, (c) => lcGroove[c]),
        l: "1/10.4*2 1/7.1p 2/10.4 2/8.2*2 2/10.4 1/7.1 2/10.4*2 2/8.2*2 3/9.3*4 3/6.1*2 3/9.4*2 2/8.3*4 r*4 2/10.4*2 1/9.3*2 1/7.1 1/10.4h 1/7.1p 2/10.4 1/7.1 1/10.4h 1/7.1p 2/10.4 2/8.2*4 3/9.3*4 2/10.4b*6 2/8.2*2 2/10.4*8 1/12.1*4 1/15.4*2 1/12.1*2 2/15.4*4 2/12.1*4 2/14.3*4 1/12.1*4 1/15.4*4 1/12.1*4 1/15.4 1/12.1p 2/15.4 1/12.1 1/15.4 1/12.1p 2/15.4 1/12.1 2/15.4 2/12.1p 3/14.3 2/12.1 3/12.1*4 3/14.3*4 3/12.1*4 4/14.3*8",
      },
      e: { ch: "Em7", sty: "end", r: `${LC.Em7}*16`, l: "3/9.3*16", b: "4/0.0*16" },
    },
  },
  {
    id: "velvet", name: "Velvet hour", level: "Hard", bpm: 120, grid: 0.5, key: 9, voice: { r: "clean", l: "clean" }, shapes: VH,
    about: "A late-night bossa. Rich chords, a soft tune, and a solo that follows every change.",
    tips: {
      r: ["Bass note first, then the chord. Thumb and fingers work better here than a pick.", "Keep it quiet. The groove is in the gaps."],
      l: ["Play the tune until you can hear it in your sleep. The solo is only a longer way of saying it.", "Lean on the long notes. They’re the ones the chords are waiting for."],
      b: ["Long, short, long, short, all the way through. Steady as breathing.", "Look one chord ahead. The next box shows you where to go."],
    },
    order: [["Intro", "i"], ["Tune", "a"], ["Tune again", "a"], ["Bridge 1", "b"], ["Coming home", "z"], ["Solo", "s"], ["Bridge 2", "b"], ["Last time", "z"], ["", "e"]],
    parts: {
      i: { ch: "Am7 Am7 Bm7♭5 E7", sty: "bossa", r: each("Am7 Am7 Bm7♭5 E7", vhr), l: rest(32), b: each("Am7 Am7 Bm7♭5 E7", vhl) },
      a: { ch: vha, sty: "bossa", r: each(vha, vhr), b: each(vha, vhl), l: `${vhTune} 1/5.1*3 2/8.4 2/5.1*4 2/6.2*3 3/7.3 2/6.2*2 1/5.1*2 1/4.1*4 1/7.4*2 2/5.2*2` },
      z: { ch: vhz, sty: "bossa", r: each(vhz, vhr), b: each(vhz, vhl), l: `${vhTune} 1/7.4*3 1/4.1 2/5.2*4 1/5.1*6 r*2 2/5.1 1/5.1 1/8.4*2 1/7.3*4` },
      b: {
        ch: vhb, sty: "bossa", r: each(vhb, vhr), b: each(vhb, vhl),
        l: "1/10.3*3 1/8.1 1/10.3*4 1/7.1*2 1/10.4*2 1/7.1*4 1/8.2*3 1/7.1 2/8.2*4 2/10.4*3 2/8.2 2/10.4*4 1/10.4*2 1/7.1*2 2/10.4*4 1/7.1*2 2/9.3*6 1/8.2*3 1/7.1 1/8.2*4 1/9.3*4 1/7.1*2 r*2",
      },
      s: {
        ch: vha, sty: "bossa", r: each(vha, vhr), b: each(vha, vhl),
        l: "r 3/5.1 2/5.1 2/8.4 1/7.3 1/8.4 1/7.3 1/5.1 2/8.4 2/5.1 3/7.3 3/5.1 4/7.3*2 r*2 4/7.3 3/5.1 3/7.3 2/6.2 1/5.1 1/8.4 1/7.3 1/5.1 2/8.4 2/6.2 3/7.4 3/4.1 4/5.2*2 r*2 4/5.2 3/4.1 3/5.2 2/5.2 2/8.4 1/7.3 2/8.4 2/5.1 2/6.2 2/5.1 3/5.1 4/7.3 3/5.1 2/5.1 1/5.1*2 1/7.3 1/5.1 2/6.2 3/7.3 3/4.1 3/7.4 2/6.3*2 2/5.2 1/4.1 1/7.4 1/4.1 2/5.2*4",
      },
      e: { ch: "Am7", sty: "end", r: `${VH.Am7}*8`, l: "1/7.3*8", b: "4/5.1*8" },
    },
  },
  {
    id: "lantern", name: "Black lantern", level: "Very hard", bpm: 138, grid: 0.25, key: 4, voice: { r: "dist", l: "dist" }, shapes: BL,
    about: "The big one: galloping riffs, a soaring chorus, and a solo with tapping and a fast run.",
    tips: {
      r: ["Down, down-up. Get the gallop even at half speed before anything else.", "Relax your picking arm. If it burns, stop and shake it out."],
      l: ["Take the solo two bars at a time. Pick the bars under Options and let them loop.", "The chorus should soar. Hold every long note right to its end."],
      b: ["Two fingers, strictly in turn, and the gallop comes by itself.", "Stay close to the kick drum."],
    },
    order: [["Intro", "i"], ["Riff 1", "f"], ["Verse 1", "v"], ["Chorus 1", "c"], ["Riff 2", "f"], ["Verse 2", "v"], ["Chorus 2", "c"], ["Solo", "s"], ["Quiet part", "i"], ["Last chorus", "c"], ["Outro", "f"], ["", "e"]],
    parts: {
      i: {
        ch: bli, sty: "none", l: rest(64), b: each(bli, (c) => `${blB[c]}*16`),
        r: each(bli, (c) => roll(BL[c], { Em: "64321234", C: "54321234", Am: "54321234", B7: "54321234" }[c], 2)),
      },
      f: { ch: blf, sty: "rock", r: each(blf, blRiff), l: rest(64), b: each(blf, blb("R-RRR-RRR-RRR-RR")) },
      v: {
        ch: blv, sty: "rock", r: each(blv, blRiff), b: each(blv, blb("R-RRR-RRR-RRR-RR")),
        l: "1/12.1*6 1/15.4*2 1/14.3*4 1/12.1*4 2/12.1*6 2/15.4*2 2/12.1*8 2/13.2*6 2/12.1*2 3/12.1*4 2/13.2*4 3/14.3*6 2/15.4*2 1/14.3*8 1/12.1*6 1/15.4*2 1/19.4*8 1/19.4*4 1/17.2*2 1/15.1*2 1/17.2*4 1/15.1*4 1/15.1*6 1/17.3*2 1/15.1*4 2/17.3*4 2/16.2*8 2/12.1*8",
      },
      c: {
        ch: blc, sty: "rock", r: each(blc, (c) => comp(BL[c], "D-----D-D-------")), b: each(blc, blb("R-R-R-R-R-R-R-R-")),
        l: "1/19.4*8 1/15.1*4 1/19.4*4 1/20.4*8 1/19.3*4 1/15.1*4 1/19.4*8 1/15.1*4 2/15.1*4 1/17.3*8 1/14.1*8 1/19.4*8 1/15.1*4 1/19.4*4 1/20.4*4 1/19.3*4 1/15.1*8 1/17.1*4 1/20.4*4 1/17.1*8 1/19.4*8 2/16.1*8",
      },
      s: {
        ch: bls, sty: "rock", r: each(bls, blRiff), b: each(bls, blb("R-RRR-RRR-RRR-RR")),
        l: `${times(tap(19, 15, 12), 2)} ${tap(20, 15, 12)} ${tap(22, 17, 14)} ` +
          "1/17.4 1/15.2p 1/13.1p 2/17.4 2/15.2p 2/13.1p 3/17.4 3/16.3p 3/14.1p 3/16.3h 3/17.4h 2/13.1 2/15.2h 2/17.4h 1/13.1*2 1/17.1*4 1/20.4*4 1/17.1v*8 " +
          "3/16.3*2 2/16.3*2 1/14.1*2 2/16.3*2 3/16.3*2 2/16.3*2 1/14.1*4 1/19.4*4 1/17.2*2 1/14.1*2 2/16.3*8",
      },
      e: { ch: "E5=m", sty: "end", r: `${RN.E5}*16`, l: "2/12.1+1/12.1*16", b: "4/0.0*16" },
    },
  },
];
