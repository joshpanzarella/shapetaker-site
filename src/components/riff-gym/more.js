// More drills, licks and steps for Riff Gym. Same notation as in engine.js:
// string/fret.finger, + joins a chord, *n is n times longer, h hammer, p pull, s slide, b bend, c curl, v vibrato, r rest.

const pick = (shape, order) => {
  const by = Object.fromEntries(shape.split("+").map((n) => [n[0], n]));
  return [...order].map((s) => by[s]).join(" ");
};
const times = (t, n) => Array(n).fill(t).join(" ");
const O = {
  Em: "6/0.0+5/2.2+4/2.3+3/0.0+2/0.0+1/0.0",
  G: "6/3.2+5/2.1+4/0.0+3/0.0+2/0.0+1/3.3",
  C: "5/3.3+4/2.2+3/0.0+2/1.1+1/0.0",
  D: "4/0.0+3/2.1+2/3.3+1/2.2",
  Am: "5/0.0+4/2.2+3/2.3+2/1.1+1/0.0",
  A: "5/0.0+4/2.1+3/2.2+2/2.3+1/0.0",
  E: "6/0.0+5/2.2+4/2.3+3/1.1+2/0.0+1/0.0",
};
// the A minor pentatonic in its five places, low string to high
const BOX = [
  "6/5.1 6/8.4 5/5.1 5/7.3 4/5.1 4/7.3 3/5.1 3/7.3 2/5.1 2/8.4 1/5.1 1/8.4",
  "6/8.2 6/10.4 5/7.1 5/10.4 4/7.1 4/10.4 3/7.1 3/9.3 2/8.2 2/10.4 1/8.2 1/10.4",
  "6/10.2 6/12.4 5/10.2 5/12.4 4/10.2 4/12.4 3/9.1 3/12.4 2/10.2 2/13.4 1/10.2 1/12.4",
  "6/12.1 6/15.4 5/12.1 5/15.4 4/12.1 4/14.3 3/12.1 3/14.3 2/13.2 2/15.4 1/12.1 1/15.4",
  "6/15.2 6/17.4 5/15.2 5/17.4 4/14.1 4/17.4 3/14.1 3/17.4 2/15.2 2/17.4 1/15.2 1/17.4",
].map((t) => t.split(" "));
const boogie = (s, n) => times(`${s}/0.0+${s - 1}/2.1 ${s}/0.0+${s - 1}/2.1 ${s}/0.0+${s - 1}/4.3 ${s}/0.0+${s - 1}/4.3`, 2 * n);
// A natural minor, three notes a string
const N3 = [[6, 5, 7, 8], [5, 5, 7, 8], [4, 5, 7, 9], [3, 5, 7, 9], [2, 6, 8, 10], [1, 7, 8, 10]].map(([s, a, b, c]) => [
  `${s}/${a}.1`, `${s}/${b}.${c - b > 1 ? 2 : 3}`, `${s}/${c}.4`,
]);
const ham = ([a, b, c]) => `${a} ${b}h ${c}h`;
const pul = ([a, b, c]) => `${c} ${b}p ${a}p`;
const order = (s, f, o) => [...o].map((k) => `${s}/${f + +k - 1}.${k}`).join(" ");
const orders = (s, f, list) => list.map((o) => order(s, f, o)).join(" ");

const strum = (c) => `${c}*2 ${c} ${c}*2 ${c} ${c} ${c}`;
const twice = (t) => t.split(" ").map((x) => `${x} ${x}`).join(" ");
// small A minor and D chords on the three thin strings
const FA = "3/5.1+2/5.1+1/5.1",
  FD = "3/7.3+2/7.4+1/5.1";

// ---- bass
// a major chord with the sixth on top, two of each: up, and back down. The root sits under the middle finger
const boog = (s, f) => twice(`${s}/${f}.2 ${s - 1}/${f - 1}.1 ${s - 1}/${f + 2}.4 ${s - 2}/${f - 1}.1`);
const boogd = (s, f) => twice(`${s - 2}/${f}.2 ${s - 2}/${f - 1}.1 ${s - 1}/${f + 2}.4 ${s - 1}/${f - 1}.1`);
// one bar of bossa: root, fifth, fifth, root
const boss = (s, f) => `${s}/${f}.1*3 ${s - 1}/${f + 2}.3 ${s - 1}/${f + 2}.3*3 ${s}/${f}.1`;
const GRV = "4/3.1 4/3.1 4/3.1 4/3.1 4/3.1 4/3.1 3/5.3 3/5.3";
const FNK = "3/7.1*3 3/7.1 1/9.3*2 3/7.1 3/7.1 3/7.1*2 2/7.1 2/9.3 1/7.1*2 2/9.3*2";
// A natural minor, three notes a string
const B3 = [["4/5.1", "4/7.3", "4/8.4"], ["3/5.1", "3/7.3", "3/8.4"], ["2/5.1", "2/7.2", "2/9.4"], ["1/5.1", "1/7.2", "1/9.4"]];
const RUN = B3.flat();
const RUND = [...RUN].reverse();
// seventh chords, one note at a time
const V7 = {
  Am: ["4/5.1", "4/8.4", "3/7.3", "2/5.1"],
  Dm: ["3/5.1", "3/8.4", "2/7.3", "1/5.1"],
  G: ["4/3.2", "3/2.1", "3/5.4", "2/3.2"],
  C: ["3/3.2", "2/2.1", "2/5.4", "1/4.3"],
  F: ["3/8.2", "2/7.1", "2/10.4", "1/9.3"],
  B: ["4/7.1", "4/10.4", "3/8.2", "2/7.1"],
  E: ["3/7.2", "2/6.1", "2/9.4", "1/7.2"],
};
// Am7, D7, G7, Cmaj7: the root, then the two notes that give the chord its color
const B7 = [["4/5.1", "2/5.2", "1/5.3"], ["3/5.2", "2/4.1", "1/5.3"], ["4/3.1", "2/3.2", "1/4.3"], ["3/3.2", "2/2.1", "1/4.4"]];

// [level, id, name, about, notes, start, goal, tips, is it music, works in any tuning]
export const moreDrills = (J, chunk) => ({
  guitar: [
    [0, "nut", "Notes by the nut", "The first frets, where most songs live. Two strings, six notes, then a small tune made of them.",
      J(1, [
        ["Thinnest string", "1/0.0 1/1.1 1/3.3 1/1.1 1/0.0 1/3.3 1/1.1 1/0.0"],
        ["Next string", "2/0.0 2/1.1 2/3.3 2/1.1 2/0.0 2/3.3 2/1.1 2/0.0"],
        ["Join them up", "2/0.0 2/1.1 2/3.3 1/0.0 1/1.1 1/3.3 1/1.1 1/0.0"],
        ["A small tune", "1/0.0 1/0.0 1/1.1 1/3.3 1/3.3 1/1.1 1/0.0 2/3.3 2/1.1 2/3.3 1/0.0 2/1.1 2/3.3*2 2/1.1*2"],
      ]), 60, 120, ["Use the index finger for fret 1 and the ring finger for fret 3.", "The frets are widest down here, so reach with the whole hand."], 1],
    [0, "ring", "Let it ring", "Hold a chord and pick it one string at a time. It already sounds like the start of a song.",
      J(1, [
        ["Em", pick(O.Em, "64321234")],
        ["Asus2", "5/0.0 4/2.2 3/2.3 2/0.0 1/0.0 2/0.0 3/2.3 4/2.2"],
        ["Change every bar", `${pick(O.Em, "6432")} 5/0.0 4/2.2 3/2.3 2/0.0 ${pick(O.Em, "6321")} 5/0.0 3/2.3 2/0.0 1/0.0`],
      ], 1), 60, 120, ["Keep every finger down so the notes run into each other.", "If a string sounds dead, a finger next to it is probably leaning on it."], 1],
    [0, "lowroad", "Low road", "A slow riff on the two thickest strings.",
      J(1, [
        ["The idea", "6/0.0 6/3.3 5/0.0 5/2.2 6/0.0 6/3.3 5/2.2 5/0.0"],
        ["Turn it round", "5/2.2 5/0.0 6/3.3 6/0.0 5/2.2 5/0.0 6/3.3 6/3.3"],
        ["Add a string", "6/0.0 5/2.2 4/2.3 5/2.2 6/3.3 5/2.2 4/0.0 5/2.2 6/0.0*2 6/3.3 5/0.0 6/0.0*4"],
      ]), 60, 130, ["Let the low string growl. Pick it a little harder than feels polite.", "Try it with the Distorted sound."], 1],
    [0, "threech", "Three-chord trick", "G, C and D. More songs use these three than any others.",
      J(1, [
        ["Two bars each", `${times(O.G, 8)} ${times(O.C, 8)}`],
        ["Now D", `${times(O.D, 8)}`],
        ["One bar each", `${times(O.G, 4)} ${times(O.C, 4)} ${times(O.D, 4)} ${O.G}*4`],
      ]), 50, 110, ["On the last strum before a change, already look at the next shape.", "Late and clean is worse than early and messy. Keep your arm moving."], 1],

    [1, "opent", "Down by the nut", "The E minor pentatonic with open strings. Rock and blues players live here.",
      J(0.5, [
        ["Up", "6/0.0 6/3.3 5/0.0 5/2.2 4/0.0 4/2.2 3/0.0 3/2.2 2/0.0 2/3.3 1/0.0 1/3.3 1/0.0 2/3.3 2/0.0 3/2.2"],
        ["Down", "1/3.3 1/0.0 2/3.3 2/0.0 3/2.2 3/0.0 4/2.2 4/0.0 5/2.2 5/0.0 6/3.3 6/0.0 5/0.0 5/2.2 6/0.0*2"],
        ["Two steps up, one back", "6/0.0 5/0.0 6/3.3 5/2.2 5/0.0 4/0.0 5/2.2 4/2.2 4/0.0 3/0.0 4/2.2 3/2.2 3/0.0 2/0.0 3/2.2 2/3.3"],
        ["And home", "1/3.3 1/0.0 2/3.3 2/0.0 3/2.2 3/0.0 4/2.2 4/0.0 5/2.2 4/2.2 5/0.0 5/2.2 6/0.0*4"],
      ]), 60, 120, ["Down, up, down, up, even when the string changes.", "Lift the ring finger only just off the string."], 1],
    [1, "boogie", "The boogie", "Two strings, two fingers, and an endless road. The engine under a thousand blues songs.",
      J(0.5, [["On A", boogie(5, 2)], ["On D", boogie(4, 2)], ["Back to A", boogie(5, 2)], ["E, D, home", `${boogie(6, 1)} ${boogie(4, 1)}`]]), 70, 140,
      ["Index finger stays at fret 2. The ring finger comes and goes at fret 4.", "All down strokes for grit, or down-up when it gets fast."], 1],
    [1, "fold", "Folk picking", "G, D, Em, C, one string at a time and always moving.",
      J(0.5, [
        ["One bar each", `${pick(O.G, "63213213")} ${pick(O.D, "43213213")} ${pick(O.Em, "63213213")} ${pick(O.C, "53213213")}`],
        ["Bass note walks", `${pick(O.G, "63435323")} ${pick(O.D, "43231232")} ${pick(O.Em, "63435323")} ${pick(O.C, "53435323")}`],
      ], 1), 60, 120, ["Hold the full chord, even the strings you aren’t picking yet.", "Down on the thick strings, up on the thin ones, or use your fingers."], 1],
    [1, "longshort", "Long and short", "Same few notes, four different rhythms. Rhythm is what people actually remember.",
      J(0.5, [
        ["Long, short short", times("3/5.1*2 3/7.3 3/8.4 3/7.3*2 3/5.1 3/7.3", 2)],
        ["Short short, long", times("3/5.1 3/7.3 3/8.4*2 3/7.3 3/5.1 3/7.3*2", 2)],
        ["Off the beat", times("2/5.1 2/8.4*2 2/5.1*2 2/8.4*2 2/5.1", 2)],
        ["Mix them", "3/5.1*2 3/7.3 3/8.4 2/5.1 2/8.4*2 2/5.1 2/8.4 2/5.1 3/7.3*2 3/5.1*4"],
      ]), 60, 120, ["Tap your foot on every beat and never let it follow your hand.", "Say it out loud first: long, short short."], 0, 1],

    [2, "perms", "Every order", "Four fingers can take turns in twenty-four ways. Here are sixteen of them, moving up the neck.",
      J(0.5, [
        ["Starting on 1", orders(3, 5, ["1234", "1243", "1324", "1342"])],
        ["Starting on 2", orders(2, 7, ["2134", "2143", "2314", "2431"])],
        ["Starting on 3", orders(3, 9, ["3124", "3142", "3214", "3421"])],
        ["Starting on 4", orders(4, 7, ["4123", "4132", "4213", "4321"])],
      ]), 50, 100, ["Don’t memorize it. Read it, slowly.", "Whichever order feels worst is the one worth repeating."], 0, 1],
    [2, "stretch", "Reach", "Wider than one finger per fret. Start high, where the frets are close, and walk it down.",
      J(0.5, [
        ["Fret 12", "2/12.1 2/14.2 2/16.4 2/14.2 3/12.1 3/14.2 3/16.4 3/14.2 4/12.1 4/14.2 4/16.4 4/14.2 3/16.4 3/14.2 3/12.1*2"],
        ["Fret 10", "2/10.1 2/12.2 2/14.4 2/12.2 3/10.1 3/12.2 3/14.4 3/12.2 4/10.1 4/12.2 4/14.4 4/12.2 3/14.4 3/12.2 3/10.1*2"],
        ["Fret 8", "2/8.1 2/10.2 2/12.4 2/10.2 3/8.1 3/10.2 3/12.4 3/10.2 4/8.1 4/10.2 4/12.4 4/10.2 3/12.4 3/10.2 3/8.1*2"],
      ]), 50, 95, ["Let your thumb slide down behind the neck. That’s where the extra reach comes from.", "Stop if it hurts. A stretch should feel long, never sharp."], 0, 1],
    [2, "roll", "Roll, don’t lift", "Two notes at the same fret on neighboring strings, with one finger. Roll the fingertip so only one note rings at a time.",
      J(0.5, [
        ["Index", "3/5.1 2/5.1 3/5.1 2/5.1 4/5.1 3/5.1 4/5.1 3/5.1 2/5.1 1/5.1 2/5.1 1/5.1 3/5.1 2/5.1 1/5.1 2/5.1"],
        ["Ring finger", "4/7.3 3/7.3 4/7.3 3/7.3 5/7.3 4/7.3 5/7.3 4/7.3 4/7.3 3/7.3 5/7.3 4/7.3 4/7.3 3/7.3 4/7.3*2"],
        ["In a phrase", "4/7.3 3/7.3 2/5.1 1/5.1 1/8.4 1/5.1 2/5.1 3/7.3 4/7.3 3/7.3 3/5.1 4/7.3 5/7.3 4/7.3 4/5.1 5/7.3"],
        ["Up high", "3/14.3 2/12.1 1/12.1 2/12.1 1/15.4 1/12.1 2/12.1 3/14.3 4/14.3 3/14.3 3/12.1 4/14.3 4/12.1 3/12.1 4/14.3*2"],
      ]), 50, 105, ["Press with the tip for the lower note, then flatten the finger for the higher one.", "If both notes ring together, you’re lifting too late."]],
    [2, "octaves", "Octave runner", "The same note low and high together, sliding all over the neck.",
      J(0.5, [
        ["Low", times("6/5.1+4/7.3", 4) + " " + times("6/3.1+4/5.3", 4) + " " + times("6/8.1+4/10.3", 4) + " " + times("6/5.1+4/7.3", 4)],
        ["Next pair of strings", times("5/7.1+3/9.4", 4) + " " + times("5/5.1+3/7.4", 4) + " " + times("5/10.1+3/12.4", 4) + " " + times("5/7.1+3/9.4", 4)],
        ["A melody", "5/12.1+3/14.4*2 5/10.1+3/12.4 5/7.1+3/9.4 5/5.1+3/7.4*2 5/7.1+3/9.4*2 5/3.1+3/5.4*2 5/5.1+3/7.4 5/7.1+3/9.4 5/5.1+3/7.4*4"],
      ]), 60, 125, ["The string in between stays silent. Touch it with the side of your index finger.", "Keep the shape locked and move your arm, not your fingers."], 1],

    [3, "boxes", "All five boxes", "The A minor pentatonic everywhere it lives, from fret 5 to fret 17. After this there are no blank spots on the neck.",
      J(0.5, BOX.map((b, i) => [`Box ${i + 1}`, [...b, b[9], b[8], b[7], b[6]].join(" ")])), 50, 110,
      ["The end of one box is the start of the next. Look for the notes they share.", "Loop one box at a time in Options before you join them."], 1],
    [3, "slides", "Glide", "Get from one place on the neck to another without lifting. Smooth, and it teaches your hand the distances.",
      J(0.5, [
        ["One string", "3/5.1 3/7.1s 3/9.1s 3/7.1s 3/5.1 3/7.1s 3/5.1s*2 3/9.1 3/12.1s 3/9.1s 3/7.1s 3/5.1*4"],
        ["Two strings", "2/5.1 2/8.1s 1/5.1 1/8.1s 1/8.1 1/10.1s 1/8.1s*2 2/8.1 2/10.1s 1/8.1 1/12.1s 1/8.1s*4"],
        ["Join two boxes", "4/5.1 4/7.3 3/5.1 3/7.3 3/9.3s 2/8.2 2/10.4 1/8.2 1/10.4 1/8.2 2/10.4 2/8.2 3/9.3 3/7.3s 3/5.1 4/7.3"],
        ["All the way up", "4/7.3 4/10.3s 3/9.2 3/12.4 2/10.2 2/13.2s 1/12.1 1/15.4 1/12.1 2/15.4 2/13.2 3/14.3 3/12.1 4/14.3 4/14.3*2"],
      ]), 50, 105, ["Keep the pressure on while you slide, or the note dies on the way.", "Look at where you’re going, not at your finger."], 1],
    [3, "legato", "One pick, three notes", "Pick a string once and hammer the other two. Coming down, pull them off. Smooth as pouring water.",
      J(1 / 3, [
        ["Thick strings", times(`${ham(N3[0])} ${ham(N3[1])} ${pul(N3[1])} ${pul(N3[0])}`, 2)],
        ["Thin strings", times(`${ham(N3[4])} ${ham(N3[5])} ${pul(N3[5])} ${pul(N3[4])}`, 2)],
        ["All the way up", `${N3.map(ham).join(" ")} ${pul(N3[5])} ${pul(N3[4])}`],
        ["All the way down", `${[...N3].reverse().map(pul).join(" ")} ${ham(N3[0])} ${ham(N3[1])}`],
      ]), 50, 110, ["Bring the fingers down like small hammers, from close to the string.", "The picked note is no louder than the rest. If it is, pick softer."], 1],
    [3, "trills", "Trills", "Pick once, then let the fretting hand do the talking.",
      J(0.25, [
        ["Index and middle", times("3/5.1 3/6.2h 3/5.1p 3/6.2h", 4)],
        ["Index and ring", times("3/5.1 3/7.3h 3/5.1p 3/7.3h", 4)],
        ["Index and pinky", times("2/5.1 2/8.4h 2/5.1p 2/8.4h", 4)],
        ["Middle and ring", times("3/6.2 3/7.3h 3/6.2p 3/7.3h", 4)],
        ["In a phrase", "3/5.1 3/7.3h 3/5.1p 4/7.3 3/5.1 3/7.3h 2/5.1*2 2/5.1 2/8.4h 2/5.1p 3/7.3 3/5.1*4"],
        ["Again, higher", "2/12.1 2/15.4h 2/12.1p 3/14.3 2/12.1 2/15.4h 1/12.1*2 1/12.1 1/15.4h 1/12.1p 2/15.4 2/12.1*4"],
      ]), 40, 85, ["Aim for the same loudness on every note, picked or not.", "Pull off slightly sideways, like plucking the string with your fretting finger."]],
    [3, "position", "Say it in another place", "One melody played in three different spots. Same notes, new hand.",
      J(0.5, [
        ["Near the nut", "3/2.2 2/1.1 1/0.0*2 2/3.3 2/1.1 3/2.2*2 2/1.1 2/3.3 1/0.0 2/3.3 2/1.1*2 3/2.2*2"],
        ["At fret 5", "4/7.3 3/5.1 2/5.1*2 3/7.3 3/5.1 4/7.3*2 3/5.1 3/7.3 2/5.1 3/7.3 3/5.1*2 4/7.3*2"],
        ["At fret 9", "5/12.3 4/10.1 3/9.1*2 4/12.3 4/10.1 5/12.3*2 4/10.1 4/12.3 3/9.1 4/12.3 4/10.1*2 5/12.3*2"],
        ["An octave higher", "2/10.3 1/8.1 1/12.4*2 1/10.3 1/8.1 2/10.3*2 1/8.1 1/10.3 1/12.4 1/10.3 1/8.1*2 2/10.3*2"],
      ]), 60, 120, ["Close your eyes on the second time through each place.", "Notice how the sound gets rounder higher up on thicker strings."], 1],

    [4, "sixes", "Rolling sixes", "Six notes that start over again before the beat does, so the accent keeps moving.",
      J(0.25, [
        ["On top", times("1/8.4 1/5.1p 2/8.4 2/5.1p 3/7.3 2/5.1", 2) + " 1/8.4 1/5.1p 2/8.4 2/5.1p"],
        ["Middle strings", times("2/8.4 2/5.1p 3/7.3 3/5.1p 4/7.3 3/5.1", 2) + " 2/8.4 2/5.1p 3/7.3 3/5.1p"],
        ["Low strings", times("4/7.3 4/5.1p 5/7.3 5/5.1p 6/8.4 5/5.1", 2) + " 4/7.3 4/5.1p 5/7.3 5/5.1p"],
        ["All the way down", "1/8.4 1/5.1p 2/8.4 2/5.1p 3/7.3 3/5.1p 4/7.3 4/5.1p 5/7.3 5/5.1p 6/8.4 6/5.1p 6/5.1*4"],
        ["Now climb", times("6/5.1 6/8.4h 5/5.1 5/7.3h 4/5.1 5/7.3", 2) + " 6/5.1 6/8.4h 5/5.1 5/7.3h"],
        ["Climb higher", times("4/5.1 4/7.3h 3/5.1 3/7.3h 2/5.1 3/7.3", 2) + " 4/5.1 4/7.3h 3/5.1 3/7.3h"],
        ["At the twelfth fret", times("1/15.4 1/12.1p 2/15.4 2/13.2p 3/14.3 2/13.2", 2) + " 1/15.4 1/12.1p 2/15.4 2/13.2p"],
        ["Down and out", "1/15.4 1/12.1p 2/15.4 2/13.2p 3/14.3 3/12.1p 4/14.3 4/12.1p 3/14.3 3/12.1p 4/14.3 4/12.1p 4/14.3*4"],
      ]), 45, 95, ["Tap your foot on the beat even though the pattern ignores it.", "Accent the first of every six and feel it drift."], 1],
    [4, "longrun", "The long run", "A minor, three notes on every string, in sixteenths. Up, down, and then in one breath.",
      J(0.25, [
        ["Low half", [...N3[0], ...N3[1], ...N3[2], N3[2][1], N3[2][0], ...[...N3[1]].reverse(), ...[...N3[0]].reverse().slice(0, 2)].join(" ")],
        ["High half", [...N3[3], ...N3[4], ...N3[5], N3[5][1], N3[5][0], ...[...N3[4]].reverse(), N3[3][2], N3[3][1]].join(" ")],
        ["In one breath", [...N3.flat(), ...N3.flat().reverse().slice(1, 11), `${N3[2][1]}*4`].join(" ")],
        ["Climb in fours", [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => N3.flat().slice(i, i + 4)).join(" ")],
        ["Fall in fours", [17, 16, 15, 14, 13, 12, 11, 10].flatMap((i) => [0, 1, 2, 3].map((k) => N3.flat()[i - k])).join(" ")],
      ]), 40, 90, ["Your hand shifts a little toward the body on the thin strings. Plan it, don’t chase it.", "Start each string with a clean pick stroke and the rest follows."], 1],
    [4, "chug", "Chug and punch", "Tight, muted sixteenths with chords that jump out. The heavy side of rhythm.",
      chunk(J(0.25, [
        ["Lock in", `6/0.0 6/0.0 6/0.0 6/0.0 6/3.1+5/5.3*4 6/0.0 6/0.0 6/0.0 6/0.0 6/5.1+5/7.3*4`],
        ["Leave a hole", `6/0.0 6/0.0 6/7.1+5/9.3*2 6/0.0 6/0.0 6/5.1+5/7.3*2 6/0.0 6/0.0 6/3.1+5/5.3*2 6/0.0 6/0.0 6/0.0 6/0.0`],
        ["Threes against four", `${times("6/0.0 6/0.0 6/3.1+5/5.3", 4)} 6/0.0 6/0.0 6/0.0 6/0.0`],
        ["Finish it", `6/0.0 6/0.0 6/0.0 6/0.0 6/10.1+5/12.3*4 6/8.1+5/10.3*2 6/7.1+5/9.3*2 6/5.1+5/7.3*4`],
        ["On the next string", `5/0.0 5/0.0 5/0.0 5/0.0 5/3.1+4/5.3*4 5/0.0 5/0.0 5/0.0 5/0.0 5/5.1+4/7.3*4`],
        ["Punch off the beat", `5/0.0 5/0.0 5/7.1+4/9.3*2 5/0.0 5/0.0 5/5.1+4/7.3*2 5/0.0 5/3.1+4/5.3*2 5/0.0 5/2.1+4/4.3*4`],
        ["Both strings", `6/0.0 6/0.0 6/0.0 6/3.1+5/5.3 6/0.0 6/0.0 6/5.1+5/7.3*2 5/0.0 5/0.0 5/0.0 5/3.1+4/5.3 5/0.0 5/0.0 5/2.1+4/4.3*2`],
        ["The last word", `${times("6/0.0 6/0.0 6/7.1+5/9.3", 2)} 6/5.1+5/7.3*2 6/3.1+5/5.3*4 6/0.0*4`],
      ])), 50, 110, ["Rest the edge of your picking hand on the strings right by the bridge.", "The chords should sound twice as big as the muted notes. That contrast is the whole trick.", "Use the Distorted sound."], 1],
    [4, "onestring", "One string, twelve frets", "E minor on the thinnest string only, from the nut to the octave and beyond. Fast hands and big, honest shifts.",
      J(0.25, [
        ["Climb", "1/0.0 1/2.1 1/3.2 1/2.1 1/2.1 1/3.2 1/5.4 1/3.2 1/5.1 1/7.3 1/8.4 1/7.3 1/7.1 1/8.2 1/10.4 1/8.2"],
        ["To the top", "1/10.1 1/12.3 1/14.4 1/12.3 1/12.1 1/14.3 1/15.4 1/14.3 1/12.1 1/15.4 1/14.3 1/12.1 1/12.1*4"],
        ["Come down", "1/15.4 1/14.3 1/12.1 1/14.3 1/12.4 1/10.2 1/8.1 1/10.2 1/10.4 1/8.2 1/7.1 1/8.2 1/8.4 1/7.3 1/5.1 1/7.3"],
        ["Home", "1/5.4 1/3.2 1/2.1 1/3.2 1/2.1 1/0.0 1/2.1 1/3.2 1/2.1 1/0.0 1/2.1 1/0.0 1/0.0*4"],
        ["Keep an open note underneath", "1/12.1 1/0.0 1/10.1 1/0.0 1/8.1 1/0.0 1/7.1 1/0.0 1/8.1 1/0.0 1/7.1 1/0.0 1/5.1 1/0.0 1/3.1 1/0.0"],
        ["Pairs", "1/2.1 1/0.0 1/3.2 1/0.0 1/5.4 1/0.0 1/3.2 1/0.0 1/7.4 1/0.0 1/5.2 1/0.0 1/8.4 1/0.0 1/7.3 1/0.0"],
        ["Race to the top", "1/0.0 1/2.1 1/3.2 1/0.0 1/3.1 1/5.3 1/7.4 1/0.0 1/7.1 1/8.2 1/10.4 1/0.0 1/10.1 1/12.3 1/14.4 1/0.0"],
        ["Hold it", "1/15.4 1/14.3 1/12.1 1/14.3 1/15.4 1/14.3 1/12.1 1/14.3 1/12.1*8"],
      ]), 40, 85, ["Shift on the way to the new note, never after it.", "Land each shift with the index finger and let the others fall in behind."], 1],

    [5, "economy", "Follow through", "When the next note is on the next string, let the pick fall into it with the same stroke. Less work, more speed.",
      J(1 / 3, [
        ["Two strings", times(`${N3[0].join(" ")} ${N3[1].join(" ")}`, 2)],
        ["Four strings", `${N3.slice(0, 4).flat().join(" ")} ${N3.slice(0, 4).flat().reverse().join(" ")}`],
        ["All six", `${N3.flat().join(" ")} ${N3[5].slice().reverse().join(" ")} ${N3[4].slice().reverse().join(" ")}`],
        ["And back", `${N3.flat().reverse().join(" ")} 5/7.3 5/8.4 5/7.3 6/8.4*3`],
      ]), 50, 120, ["Down, up, down, and that last down keeps falling onto the next string.", "It should feel like one push, not two picks."], 1],
    [5, "leaps", "Mind the gap", "Skip a string every time, and hit the right one without looking.",
      J(0.25, [
        ["Small leaps", "4/5.1 4/7.3 2/5.1 2/8.4 4/7.3 4/5.1 2/8.4 2/5.1 3/5.1 3/7.3 1/5.1 1/8.4 3/7.3 3/5.1 1/8.4 1/5.1"],
        ["Bigger leaps", "5/5.1 5/7.3 2/5.1 2/8.4 5/7.3 5/5.1 2/8.4 2/5.1 4/5.1 4/7.3 1/5.1 1/8.4 4/7.3 4/5.1 1/8.4 1/5.1"],
        ["One note each", "4/7.3 2/5.1 3/5.1 1/5.1 2/8.4 3/7.3 1/8.4 2/5.1 4/7.3 2/5.1 3/7.3 1/5.1 2/8.4 3/5.1 2/5.1 4/7.3"],
        ["Make it sing", "4/7.3 2/5.1 1/5.1 2/5.1 3/5.1 1/5.1 1/8.4 1/5.1 4/5.1 2/8.4 1/8.4 2/8.4 4/7.3*4"],
        ["Chords in the gaps", "5/12.3 3/9.1 2/10.2 1/12.4 2/10.2 3/9.1 5/12.3 3/9.1 5/10.3 3/9.2 2/8.1 1/8.1 2/8.1 3/9.2 5/10.3 3/9.2"],
        ["Same idea, lower", "5/8.3 3/5.1 2/6.2 1/8.4 2/6.2 3/5.1 5/8.3 3/5.1 5/7.3 3/4.1 2/5.2 1/7.4 2/5.2 3/4.1 5/7.3 3/4.1"],
        ["Outside in", "5/7.3 1/5.1 5/7.3 1/8.4 4/7.3 2/5.1 4/7.3 2/8.4 5/5.1 1/5.1 5/5.1 1/8.4 4/5.1 2/5.1 4/5.1 2/8.4"],
        ["Come to rest", "5/7.3 2/5.1 1/5.1 2/5.1 5/7.3 2/5.1 1/8.4 2/5.1 5/7.3 3/5.1 1/5.1 3/5.1 4/7.3*4"],
      ]), 40, 85, ["Anchor your picking hand lightly on the bridge so it can measure the distance.", "Mute the skipped string with whatever finger is nearest."], 1],
    [5, "snake", "The whole snake", "Four frets, all strings, then slide up one and come back. The classic hand builder at full speed.",
      J(0.25, [
        ["From fret 1", [6, 5, 4, 3, 2, 1].map((s) => order(s, 1, "1234")).join(" ") + " " + [1, 2].map((s) => order(s, 2, "4321")).join(" ")],
        ["Fret 5", [3, 4, 5, 6].map((s) => order(s, 5, "4321")).join(" ") + " " + [6, 5, 4, 3].map((s) => order(s, 6, "1234")).join(" ")],
        ["Fret 9", [2, 1].map((s) => order(s, 9, "1324")).join(" ") + " " + [1, 2].map((s) => order(s, 10, "4231")).join(" ") + " " + [3, 4].map((s) => order(s, 9, "4231")).join(" ") + " " + [5, 6].map((s) => order(s, 9, "4321")).join(" ")],
      ]), 40, 90, ["The frets get smaller as you go up. Let your hand get smaller too.", "Relax your thumb. If it aches, you’re squeezing."], 0, 1],
    [5, "drive", "Night drive study", "Fourteen bars that use everything: picked chords, a run, slides, octaves and one last climb.",
      J(0.5, [
        ["Picked chords", `${pick(O.Am, "54321234")} 4/3.3 3/2.2 2/1.1 1/1.1 2/1.1 3/2.2 2/1.1 3/2.2 ${pick(O.C, "54321234")} ${pick(O.G, "64321234")}`],
        ["The same, faster", `${pick(O.Am, "5432123454321232")} 4/3.3 3/2.2 2/1.1 1/1.1 2/1.1 3/2.2 4/3.3 3/2.2 2/1.1 1/1.1 2/1.1 3/2.2 4/3.3 3/2.2 2/1.1 3/2.2`, 0.25],
        ["Run", "5/5.1 5/7.3 4/5.1 4/7.3 3/5.1 3/7.3 2/5.1 2/8.4 1/5.1 1/8.4 1/5.1 2/8.4 2/5.1 3/7.3 3/5.1 4/7.3 4/5.1 4/7.3 3/5.1 3/7.3 2/5.1 2/8.4 1/5.1 1/8.4 1/7.3 1/5.1 2/8.4 2/6.2 2/5.1*4", 0.25],
        ["Octaves", "5/12.1+3/14.4*3 5/10.1+3/12.4 5/7.1+3/9.4*2 5/5.1+3/7.4*2 5/8.1+3/10.4*3 5/7.1+3/9.4 5/5.1+3/7.4*4"],
        ["Climb", "4/7.3 3/5.1 2/5.1 1/5.1 4/10.3 3/9.2 2/10.3 1/8.1 4/14.3 3/14.3 2/13.2 1/12.1 1/17.4 1/12.1 2/13.2 3/14.3"],
        ["Home", "1/12.1*2 1/8.1*2 1/5.1*2 2/5.1*2 3/5.1*2 4/7.3*6"],
      ], 0), 50, 105, ["Learn it one part at a time. Options can loop just those bars.", "Watch the change into the third part. The notes stay fast, the hand has to jump."], 1],
    [0, "sameshape", "Same shape, new strings", "E and A minor are one shape on different strings. Then C, which is only one finger away.",
      J(1, [
        ["E and Am", times(`${times(O.E, 4)} ${times(O.Am, 4)}`, 2)],
        ["Am and C", times(`${times(O.Am, 4)} ${times(O.C, 4)}`, 2)],
        ["All three", `${times(O.Am, 4)} ${times(O.C, 4)} ${times(O.E, 4)} ${O.Am}*4`],
      ]), 50, 110, ["From E to A minor, lift the whole shape at once and put it down one string over.", "From A minor to C, only the ring finger moves. Leave the other two where they are."], 1],
    [0, "asktune", "Question and answer", "Two short phrases that ask, and two that answer. Long notes give you time to look ahead.",
      J(1, [
        ["The question", "3/0.0 3/2.2 2/0.0*2 2/1.1 2/0.0 3/2.2*2"],
        ["The answer", "2/0.0 2/1.1 2/3.3*2 2/1.1 3/2.2 3/0.0*2"],
        ["Ask again, higher", "2/3.3 1/0.0 1/3.3*2 1/1.1 1/0.0 2/3.3*2"],
        ["And settle", "1/0.0 2/3.3 2/1.1*2 2/3.3 2/0.0 2/1.1*2"],
      ]), 60, 120, ["Let the long notes ring for their full two beats.", "Hum it once before you play it."], 1],

    [1, "strum", "The strum everyone uses", "Down, down-up, up, down-up. Your arm never stops. Sometimes it just misses the strings on purpose.",
      J(0.5, [
        ["Warm up", [O.G, O.Em].map((c) => times(`${c}*2 ${c} ${c}`, 2)).join(" ")],
        ["The real one", [O.G, O.Em].map(strum).join(" ")],
        ["Change every bar", [O.G, O.Em, O.C, O.D].map(strum).join(" ")],
      ]), 55, 120, ["Swing your arm down on every beat, even when there’s nothing to hit.", "The gap in the middle is the whole trick. Don’t fill it."], 1],
    [1, "bassstrum", "Bass note, then strum", "Thumb on the low string, then the chord. One guitar that sounds like two.",
      J(0.5, [
        ["G", times("6/3.2*2 3/0.0+2/0.0+1/3.3 3/0.0+2/0.0+1/3.3 4/0.0*2 3/0.0+2/0.0+1/3.3 3/0.0+2/0.0+1/3.3", 2)],
        ["C, then D", "5/3.3*2 3/0.0+2/1.1+1/0.0 3/0.0+2/1.1+1/0.0 4/2.2*2 3/0.0+2/1.1+1/0.0 3/0.0+2/1.1+1/0.0 4/0.0*2 3/2.1+2/3.3+1/2.2 3/2.1+2/3.3+1/2.2 5/0.0*2 3/2.1+2/3.3+1/2.2 3/2.1+2/3.3+1/2.2"],
        ["Walk to C", "6/3.2*2 3/0.0+2/0.0+1/3.3*2 5/0.0*2 5/2.1*2 5/3.3*2 3/0.0+2/1.1+1/0.0*2 4/2.2*2 3/0.0+2/1.1+1/0.0*2"],
        ["And walk home", `5/3.3*2 3/0.0+2/1.1+1/0.0*2 5/2.2*2 5/0.0*2 6/3.2*2 3/0.0+2/0.0+1/3.3*2 ${O.G}*4`],
      ]), 60, 130, ["Aim for one low string, then brush only the thin ones.", "The walk is three steps. Say the last one out loud: that’s where the chord changes."], 1],

    [2, "pairs", "Two fingers at once", "Put down two fingers together, lift them, and land the other two. Harder than it looks.",
      J(0.5, [
        ["1 and 2, 3 and 4", times("4/5.1+3/6.2 4/7.3+3/8.4", 8)],
        ["1 and 3, 2 and 4", times("4/5.1+3/7.3 4/6.2+3/8.4", 8)],
        ["1 and 4, 2 and 3", times("4/5.1+3/8.4 4/6.2+3/7.3", 8)],
        ["Now something sweet", "3/5.2+1/5.3*2 3/7.2+1/7.3*2 3/9.2+1/8.1*2 3/7.2+1/7.3*2 3/10.2+1/10.3*2 3/9.2+1/8.1*2 3/7.2+1/7.3*2 3/5.2+1/5.3*2"],
      ]), 45, 95, ["Both fingers should land at the same moment. Listen for one sound, not two.", "In the last part, mute the string in the middle with your middle finger."]],
    [2, "pinky", "Pinky school", "The smallest finger does the work for once, and then gets a riff of its own.",
      J(0.5, [
        ["Pinky leads", times("3/8.4 3/5.1 3/7.3 3/8.4 3/6.2 3/8.4 3/5.1 3/8.4", 2)],
        ["Across the strings", "6/8.4 6/5.1 5/8.4 5/5.1 4/8.4 4/5.1 3/8.4 3/5.1 2/8.4 2/5.1 1/8.4 1/5.1 2/8.4 2/5.1 3/8.4 3/5.1"],
        ["A riff that needs it", "6/5.1 6/8.4 5/7.3 5/8.4 5/7.3 5/5.1 6/8.4 6/5.1 6/5.1 6/8.4 5/7.3 5/8.4 4/5.1 5/8.4 5/7.3*2"],
        ["The same, up high", "2/10.1 2/13.4 1/12.3 1/13.4 1/12.3 1/10.1 2/13.4 2/10.1 2/10.1 2/13.4 1/12.3 1/13.4 1/12.3*4"],
      ]), 50, 105, ["Keep the pinky curved. If it goes flat, slow down.", "Turn your hand a little so the pinky sits right above the string."], 1],

    [3, "bluenote", "One note more", "Add a single note to the pentatonic and it turns into the blues. It wants to move, so never stay on it long.",
      J(0.5, [
        ["Find it", "6/5.1 6/8.4 5/5.1 5/6.2 5/7.3 4/5.1 4/7.3 3/5.1 3/7.3 3/8.4 2/5.1 2/8.4 1/5.1 1/8.4 1/5.1*2"],
        ["Hammer through it", "5/5.1 5/6.2h 5/7.3h 4/5.1 4/7.3*2 4/5.1 5/7.3 3/7.3 3/8.4h 3/7.3p 3/5.1p 4/7.3*2 3/5.1 4/7.3"],
        ["Lean on it", "3/8.4*2 3/7.3 3/5.1 4/7.3*2 3/5.1 3/7.3 3/8.4*2 3/7.3 3/5.1 4/7.3*4"],
        ["A low riff", "6/5.1 6/5.1 6/8.4 5/5.1 5/6.2 5/5.1 6/8.4 6/5.1 6/5.1 6/5.1 6/8.4 5/5.1 5/6.2 5/7.3 6/5.1*2"],
      ]), 55, 115, ["The new note is fret 6 on the A string and fret 8 on the G string.", "Pass through it, or lean on it and let go. Both work."], 1],

    [4, "gears", "Change gears", "The same few notes at two, three and four a beat. The beat stays put and only your hand speeds up.",
      J(0.5, [
        ["Two a beat", times("4/5.1 4/7.3 3/5.1 3/7.3 2/5.1 3/7.3 3/5.1 4/7.3", 2)],
        ["Three a beat", times("4/5.1 4/7.3 3/5.1 3/7.3 3/5.1 4/7.3", 4), 1 / 3],
        ["Four a beat", times("4/5.1 4/7.3 3/5.1 3/7.3 2/5.1 3/7.3 3/5.1 4/7.3", 4), 0.25],
        ["Back to three", times("4/5.1 4/7.3 3/5.1 3/7.3 3/5.1 4/7.3", 2), 1 / 3],
        ["Back to two", "4/5.1 4/7.3 3/5.1 3/7.3 2/5.1 3/7.3 4/7.3*2"],
      ]), 45, 100, ["Tap your foot and trust it. The foot never changes speed.", "Three a beat is the one people rush. Say “tri-po-let”."], 1],
    [4, "scratch", "Sixteenth strum", "Small chords, a loose wrist and a hand that never stops. The engine room of funk and disco.",
      J(0.25, [
        ["On the beat, then a push", [FA, FD].map((c) => times(`${c}*4 ${c}*3 ${c}`, 2)).join(" ")],
        ["Three, three, two", [FA, FD].map((c) => times(`${c}*3 ${c}*3 ${c}*2`, 2)).join(" ")],
        ["Busy hands", [FA, FD].map((c) => times(`${c} ${c} ${c}*2 ${c} ${c}*2 ${c}`, 2)).join(" ")],
        ["Four a beat, and land", `${times(FA, 16)} ${times(FD, 8)} ${FA}*8`],
      ]), 50, 105, ["Only the three thin strings. Think of shaking water off your hand.", "Loosen your fretting hand between chords so they come out short."], 1],
  ],
  bass: [
    [0, "b-nut", "Notes by the nut", "Open strings and the first three frets. Most bass lines never leave this place.",
      J(1, [
        ["Thickest string", "4/0.0 4/1.1 4/3.3 4/1.1 4/0.0 4/3.3 4/1.1 4/0.0"],
        ["Next string", "3/0.0 3/2.2 3/3.3 3/2.2 3/0.0 3/3.3 3/2.2 3/0.0"],
        ["Join them up", "4/0.0 4/3.3 3/0.0 3/2.2 3/3.3 3/2.2 3/0.0 4/3.3"],
        ["A small line", "3/3.3 3/3.3 3/2.2 3/0.0 4/3.3 4/3.3 3/0.0 3/2.2 3/3.3 3/0.0 4/3.3 3/2.2 3/3.3*4"],
      ]), 60, 120, ["The frets are wide here. Reach with the whole hand.", "Hold each note until the next one starts."], 1],
    [1, "b-rhythm", "Long and short", "One note, four rhythms. This is most of the job.",
      J(0.5, [
        ["Long, short short", times("3/5.1*2 3/5.1 3/5.1", 4)],
        ["Push", times("3/5.1*3 3/5.1*3 3/5.1*2", 2)],
        ["Off the beat", times("3/5.1 3/5.1*2 3/5.1*2 3/5.1*2 3/5.1", 2)],
        ["Now move", "3/5.1*3 3/5.1 3/8.4*2 3/7.3*2 4/5.1*3 4/5.1 4/8.4*2 3/5.1*2"],
      ]), 60, 130, ["Play with the click and try to make it disappear.", "The length of a note matters as much as where it starts."], 0, 1],
    [1, "b-chroma", "Creep up on it", "Half steps that lead into the next root. The oldest trick in the bass book.",
      J(0.5, [
        ["Into D", "4/5.1 4/5.1 4/5.1 4/5.1 3/2.1 3/3.2 3/4.3 3/4.3 3/5.4 3/5.4 3/5.4 3/5.4 3/5.4 3/5.4 3/5.4*2"],
        ["Back to A", "3/5.2 3/5.2 3/5.2 3/5.2 4/8.4 4/7.3 4/6.2 4/6.2 4/5.1 4/5.1 4/5.1 4/5.1 4/5.1 4/5.1 4/5.1*2"],
        ["To E and home", "4/5.1 4/5.1 3/5.1 3/6.2 3/7.3 3/7.3 3/7.3 3/7.3 3/7.3 3/6.2 3/5.1 4/8.4 4/5.1*4"],
      ]), 60, 130, ["The last note before the change is the one that pulls.", "Keep the eighths perfectly even while your hand moves."], 1],
    [2, "b-perms", "Every order", "Four fingers, twelve orders, three places on the neck.",
      J(0.5, [
        ["Starting on 1", orders(3, 5, ["1234", "1324", "1423", "1342"])],
        ["Starting on 2", orders(2, 7, ["2134", "2314", "2413", "2431"])],
        ["Starting on 4", orders(3, 9, ["4321", "4123", "4231", "4132"])],
      ]), 50, 100, ["Read it slowly. The point is telling the fingers apart.", "If the stretch is too much, start the same shapes higher up."], 0, 1],
    [2, "b-tenths", "Wide and sweet", "Root low, third way up high. Two notes that sound like a whole chord.",
      J(0.5, [
        ["A and F sharp minor", "4/5.1*2 1/6.2*2 4/5.1 1/6.2 4/5.1 1/6.2 4/2.1*2 1/2.1*2 4/2.1 1/2.1 4/2.1 1/2.1"],
        ["D and E", "4/10.1*2 1/11.2*2 4/10.1 1/11.2 4/10.1 1/11.2 4/12.1*2 1/13.2*2 4/12.1 1/13.2 4/12.1 1/13.2"],
        ["Roll them", "4/5.1 1/6.2 4/5.1*2 4/2.1 1/2.1 4/2.1*2 4/10.1 1/11.2 4/10.1*2 4/12.1 1/13.2 4/12.1*2"],
        ["Walk between them", "4/5.1*2 1/6.2*2 4/5.1 4/4.1 4/2.1*2 1/2.1*2 4/2.1 4/3.2 4/5.1*2 1/6.2*2"],
      ]), 50, 100, ["Pluck the low note with your thumb and the high one with a finger.", "Let both ring. This is the bass playing piano."], 1],
    [3, "b-boxes", "Up the whole neck", "The A minor pentatonic in four places, from fret 5 to fret 15.",
      J(0.5, [
        ["Fret 5", "4/5.1 4/8.4 3/5.1 3/7.3 2/5.1 2/7.3 1/5.1 1/7.3 1/5.1 2/7.3 2/5.1 3/7.3 3/5.1 4/8.4 4/5.1*2"],
        ["Fret 7", "4/8.2 4/10.4 3/7.1 3/10.4 2/7.1 2/10.4 1/7.1 1/9.3 1/7.1 2/10.4 2/7.1 3/10.4 3/7.1 4/10.4 4/8.2*2"],
        ["Fret 9", "4/10.2 4/12.4 3/10.2 3/12.4 2/10.2 2/12.4 1/9.1 1/12.4 1/9.1 2/12.4 2/10.2 3/12.4 3/10.2 4/12.4 4/10.2*2"],
        ["Fret 12", "4/12.1 4/15.4 3/12.1 3/15.4 2/12.1 2/14.3 1/12.1 1/14.3 1/12.1 2/14.3 2/12.1 3/15.4 3/12.1*4"],
      ]), 50, 110, ["Look for the notes two places share. Those are the doors between them.", "Play up high like you mean it. It shouldn’t sound like a mistake."], 1],
    [4, "b-ghost", "Sixteenth engine", "A steady stream of short notes with the root jumping out. The funk workout.",
      J(0.25, [
        ["Root and octave", times("4/5.1 4/5.1 2/7.3 4/5.1 4/5.1 2/7.3 4/5.1 2/7.3", 2)],
        ["Move it", times("3/5.1 3/5.1 1/7.3 3/5.1 3/5.1 1/7.3 3/5.1 1/7.3", 2)],
        ["Add a turn", "4/5.1 4/5.1 2/7.3 4/5.1 3/7.3 2/5.1 2/7.3 4/5.1 4/5.1 4/5.1 4/8.4 4/5.1 3/5.1 3/7.3 4/5.1*2"],
        ["Land it", "3/5.1 3/5.1 1/7.3 3/5.1 2/7.3 1/5.1 1/7.3 3/5.1 3/5.1 3/7.3 4/8.4 4/5.1 4/5.1*4"],
        ["Up two frets", times("4/7.1 4/7.1 2/9.3 4/7.1 4/7.1 2/9.3 4/7.1 2/9.3", 2)],
        ["Long, then busy", "3/7.1*4 3/7.1 3/7.1 1/9.3 3/7.1 2/9.3 1/7.1 1/9.3 3/7.1 3/9.3 3/7.1 4/10.4 4/7.1"],
        ["Back down", "4/7.1 4/7.1 2/9.3 4/7.1 4/8.1 4/8.1 2/10.3 4/8.1 4/7.1 4/7.1 2/9.3 4/7.1 4/5.1 4/5.1 2/7.3 4/5.1"],
        ["One last turn", "4/5.1 4/8.4 3/5.1 3/7.3 2/5.1 2/7.3 1/5.1 1/7.3 2/7.3 2/5.1 3/7.3 4/8.4 4/5.1*4"],
      ]), 45, 95, ["Light hands. The harder you dig in, the slower you get.", "Swap your two plucking fingers all the time, even when it jumps strings."], 1],
    [5, "b-circle", "Round the circle", "Walk through eight chords, each one pulling toward the next.",
      J(1, [
        ["Am, Dm, G, C", "4/5.1 4/8.4 3/7.3 3/6.2 3/5.1 3/8.4 2/7.3 4/4.1 4/3.1 3/2.1 3/5.4 3/4.3 3/3.2 2/2.1 2/5.4 4/2.1"],
        ["F, B, E, Am", "4/1.1 3/0.0 3/3.3 3/1.1 3/2.1 2/0.0 2/3.3 4/1.1 4/0.0 4/4.4 3/2.2 4/4.4 4/5.1 3/3.1 3/7.4 4/5.1"],
      ]), 70, 160, ["Every fourth note is a half step from the next root. Hear it lean.", "Learn one bar, then the join, then the next bar."], 1],
    [5, "b-study", "Night bus study", "Eight bars: a groove, a walk, a high melody, and a fast way home.",
      J(0.5, [
        ["Groove", times("4/5.1*2 4/5.1 2/7.3 4/8.4 4/5.1 3/5.1 3/7.3", 2)],
        ["Walk", "4/1.1*2 3/0.0*2 3/3.3*2 4/2.2*2 4/3.3*2 3/2.2*2 3/5.4*2 4/4.1*2"],
        ["Melody up high", "1/14.3*2 1/12.1 2/14.3 1/12.1*2 1/9.1*2 2/10.1*2 2/12.3 1/9.1 2/10.1*4"],
        ["Fast way home", "1/7.3 1/5.1 2/7.3 2/5.1 3/7.3 3/5.1 4/8.4 4/5.1 3/5.1 3/7.3 2/5.1 2/7.3 1/5.1 1/7.3 1/5.1 2/7.3 1/7.3 1/5.1 2/7.3 2/5.1 3/7.3 3/5.1 4/8.4 4/5.1 4/5.1*8", 0.25],
      ]), 50, 105, ["Learn it one part at a time.", "Come out of the melody early enough to be ready for the run."], 1],
    [0, "b-three", "Three roots", "G, C and D. Half the songs in the world need nothing else from a bass player.",
      J(1, [
        ["Four each", `${times("4/3.3", 4)} ${times("3/3.3", 4)} ${times("2/0.0", 4)} ${times("4/3.3", 4)}`],
        ["Two each", times("4/3.3 4/3.3 3/3.3 3/3.3 2/0.0 2/0.0 4/3.3 4/3.3", 2)],
        ["One long note each", "4/3.3*4 3/3.3*4 2/0.0*4 4/3.3*4"],
      ]), 60, 130, ["Say the name of each note as you play it.", "The change always lands on beat one. That’s the note to get right."], 1],
    [0, "b-long", "Make it last", "Long notes, then shorter ones. A bass player is judged by where a note ends as much as where it starts.",
      J(1, [
        ["Four beats each", "4/0.0*4 3/0.0*4 2/0.0*4 3/0.0*4"],
        ["Two beats each", times("4/0.0*2 4/3.3*2 3/0.0*2 3/2.2*2", 2)],
        ["Long, short short", "3/0.0*2 3/2.2 3/3.3 2/0.0*2 3/3.3 3/2.2 3/0.0*2 4/3.3*2 3/0.0*4"],
      ]), 60, 120, ["Hold each note right up to the next one, with no hole in between.", "Stop an open string by laying a finger on it."], 1],
    [0, "b-lowroad", "Low road", "A slow, heavy riff on the two thickest strings.",
      J(1, [
        ["The idea", "4/0.0 4/0.0 4/3.3 3/0.0 4/0.0 4/0.0 3/2.2 3/0.0"],
        ["Turn it round", "3/2.2 3/0.0 4/3.3 4/0.0 3/2.2 3/0.0 4/3.3 4/3.3"],
        ["Add a string", "4/0.0 3/2.2 2/2.3 3/2.2 4/3.3 3/2.2 2/0.0 3/2.2 4/0.0*2 4/3.3 3/0.0 4/0.0*4"],
      ]), 60, 130, ["Pluck near the neck for a darker sound, near the bridge for a harder one.", "Play it quietly once. It should still feel heavy."], 1],
    [0, "b-two", "Root and fifth", "Two notes that fit nearly every chord, in one shape you can slide anywhere.",
      J(1, [
        ["On G", times("4/3.1 3/5.3", 4)],
        ["Slide it to A", times("4/5.1 3/7.3", 4)],
        ["One string over", `${times("3/3.1 2/5.3", 2)} ${times("3/5.1 2/7.3", 2)}`],
        ["Follow the song", `${times("4/3.1 3/5.3", 2)} ${times("3/3.1 2/5.3", 2)} ${times("3/5.1 2/7.3", 2)} 4/3.1 3/5.3 4/3.1*2`],
      ]), 60, 130, ["Index finger on the root, ring finger two frets up on the next string.", "Your hand keeps its shape. Only the arm moves."], 1],
    [0, "b-along", "Along one string", "Up and down a single string, to learn how far apart things are.",
      J(1, [
        ["The A string", "3/0.0 3/2.1 3/3.2 3/5.4 3/3.2 3/2.1 3/0.0 3/0.0"],
        ["The E string", "4/0.0 4/2.1 4/3.2 4/5.4 4/3.2 4/2.1 4/0.0 4/0.0"],
        ["Index finger only", "3/0.0 3/3.1 3/5.1 3/7.1 3/5.1 3/3.1 3/2.1 3/0.0"],
        ["A tune on one string", "3/0.0*2 3/3.1*2 3/5.3*2 3/3.1*2 3/7.1*2 3/5.1 3/3.1 3/0.0*4"],
      ]), 60, 115, ["Look at the fret you’re going to, not the one you’re leaving.", "Loosen your thumb before each move so it travels with the hand."], 1],
    [0, "b-scale1", "Your first scale", "C major by the nut: the sound of do, re, mi. Five notes, then all eight.",
      J(1, [
        ["Five notes", "3/3.3 2/0.0 2/2.2 2/3.3 1/0.0 2/3.3 2/2.2 2/0.0"],
        ["Three more", "1/0.0 1/2.1 1/4.3 1/5.4 1/4.3 1/2.1 1/0.0 1/0.0"],
        ["The whole thing", "3/3.3 2/0.0 2/2.2 2/3.3 1/0.0 1/2.1 1/4.3 1/5.4 1/5.4 1/4.3 1/2.1 1/0.0 2/3.3 2/2.2 2/0.0 3/3.3"],
        ["Skip one", "3/3.3 2/2.2 2/0.0 2/3.3 2/2.2 1/0.0 2/3.3 1/2.2 1/0.0 2/3.3 2/2.2 2/0.0 3/3.3*4"],
      ]), 60, 120, ["Sing along. You already know this one.", "Your hand moves up a little for the last three notes."], 1],

    [1, "b-boogie", "The boogie", "Up the chord and down again, two of each. A thousand dance floors ran on this.",
      J(0.5, [
        ["On A", `${boog(4, 5)} ${boogd(4, 5)}`],
        ["On D", `${boog(3, 5)} ${boogd(3, 5)}`],
        ["Back to A", `${boog(4, 5)} ${boogd(4, 5)}`],
        ["E, then D", `${boog(3, 7)} ${boog(3, 5)}`],
        ["Home", "4/5.2 4/5.2 3/4.1 3/4.1 3/7.4 3/7.4 3/4.1 3/4.1 4/5.2*8"],
      ]), 70, 150, ["Middle finger on the root. Then every note sits under a finger.", "It’s the same shape on every chord. Only the starting place changes."], 1],
    [1, "b-ask", "Question and answer", "A two-bar line that asks something, and another that answers it.",
      J(0.5, [
        ["The question", "4/5.1*2 4/5.1 3/5.1 3/7.3*2 3/5.1*2 4/8.4*2 4/8.4 3/5.1 4/5.1*4"],
        ["The answer", "4/5.1*2 4/5.1 3/5.1 3/7.3*2 2/5.1*2 2/7.3*2 2/5.1 3/7.3 3/5.1*2 4/8.4*2"],
        ["Ask it on D", "3/5.1*2 3/5.1 2/5.1 2/7.3*2 2/5.1*2 3/8.4*2 3/8.4 2/5.1 3/5.1*4"],
        ["Go home", "4/5.1*2 4/8.4 3/5.1 3/7.3 3/5.1 4/8.4*2 4/5.1*8"],
      ]), 60, 125, ["Both lines begin the same way. The ending is what changes the meaning.", "Hold the last note of the question a bit longer than feels natural."], 1],
    [1, "b-opent", "Down by the nut", "The E minor pentatonic with open strings. Easy on the hand and huge in sound.",
      J(0.5, [
        ["Up and down", "4/0.0 4/3.3 3/0.0 3/2.2 2/0.0 2/2.2 1/0.0 1/2.2 1/0.0 2/2.2 2/0.0 3/2.2 3/0.0 4/3.3 4/0.0*2"],
        ["Two steps up, one back", "4/0.0 3/0.0 4/3.3 3/2.2 3/0.0 2/0.0 3/2.2 2/2.2 2/0.0 1/0.0 2/2.2 1/2.2 1/0.0 2/2.2 2/0.0 3/2.2"],
        ["A riff", "4/0.0 4/0.0 4/3.3 4/0.0 3/0.0 4/0.0 3/2.2 3/0.0 4/0.0 4/0.0 4/3.3 4/0.0 2/0.0 3/2.2 3/0.0 4/3.3"],
        ["And home", "2/2.2 2/0.0 3/2.2 3/0.0 4/3.3*2 3/0.0*2 4/0.0*8"],
      ]), 60, 125, ["Rest your thumb on the E string when you play the others, so it stays quiet.", "Swap plucking fingers on every note."], 1],
    [1, "b-fill", "Three bars and a fill", "Hold the groove, then say something in the last bar. This is how bass parts are really built.",
      J(0.5, [
        ["Fill on the low strings", `${times(GRV, 3)} 3/5.3 3/3.1 4/6.4 4/3.1 4/6.4 4/3.1 3/3.1 3/5.3`],
        ["Fill from the top", `${times(GRV, 3)} 1/5.3 1/3.1 2/5.3 2/3.1 3/5.3 3/3.1 4/6.4 4/3.1`],
        ["Climb, and stop", `${times(GRV, 2)} 4/3.1 4/6.4 3/3.1 3/5.3 2/3.1 2/5.3 1/3.1 1/5.3 4/3.1*8`],
      ]), 65, 135, ["The fill is worth nothing if beat one comes late afterwards.", "Once you know these, make up your own from the same notes."], 1],
    [1, "b-cross", "Across the strings", "One chord spread over all four strings. A workout for the plucking hand.",
      J(0.5, [
        ["Up and over", times("4/5.1 3/7.3 2/5.1 1/5.1 1/5.1 2/5.1 3/7.3 4/5.1", 2)],
        ["Drop and jump", times("4/5.1 2/5.1 3/7.3 1/5.1 2/5.1 3/7.3 2/5.1 4/5.1", 2)],
        ["The D shape", times("3/5.1 2/7.3 1/5.1 1/7.3 1/7.3 1/5.1 2/7.3 3/5.1", 2)],
        ["One of each", "4/5.1 3/7.3 2/5.1 1/5.1 2/5.1 3/7.3 4/5.1*2 3/5.1 2/7.3 1/5.1 1/7.3 4/5.1*4"],
      ]), 55, 115, ["On the way down, let one finger fall from string to string.", "Lay the index finger flat enough to cover two strings."], 1],

    [2, "b-weak", "Weak pairs", "The ring finger and pinky share a tendon and hate working alone. Teach them.",
      J(0.5, [
        ["Ring and pinky", `${times("3/7.3 3/8.4", 4)} ${times("2/7.3 2/8.4", 4)}`],
        ["Middle and pinky", `${times("3/6.2 3/8.4", 4)} ${times("2/6.2 2/8.4", 4)}`],
        ["Three fingers", times("3/6.2 3/7.3 3/8.4 3/7.3 2/6.2 2/7.3 2/8.4 2/7.3", 2)],
        ["Over two strings", times("3/7.3 2/8.4 3/8.4 2/7.3", 4)],
      ]), 50, 100, ["Slow is fine. Even is what counts.", "Shake your hand out after each round."], 0, 1],
    [2, "b-triads", "Major and minor", "Two shapes that spell the two kinds of chord. One note between them changes the whole mood.",
      J(0.5, [
        ["A major", times("4/5.2 3/4.1 3/7.4 2/7.4 3/7.4 3/4.1 4/5.2*2", 2)],
        ["A minor", times("4/5.1 4/8.4 3/7.3 2/7.3 3/7.3 4/8.4 4/5.1*2", 2)],
        ["Side by side", "4/5.2 3/4.1 3/7.4 2/7.4 3/7.4 3/4.1 4/5.2*2 4/5.1 4/8.4 3/7.3 2/7.3 3/7.3 4/8.4 4/5.1*2"],
        ["D, then B minor", "3/5.2 2/4.1 2/7.4 1/7.4 2/7.4 2/4.1 3/5.2*2 4/7.1 4/10.4 3/9.3 2/9.3 3/9.3 4/10.4 4/7.1*2"],
      ]), 55, 115, ["Major starts on the middle finger, minor on the index.", "Play one, shut your eyes, and name it."], 1],
    [2, "b-low", "One, two, four", "Down by the nut the frets are too wide for one finger each. Skip the ring finger and your hand can relax.",
      J(0.5, [
        ["Frets 1 to 3", "4/1.1 4/2.2 4/3.4 3/1.1 3/2.2 3/3.4 2/1.1 2/2.2 2/3.4 2/2.2 2/1.1 3/3.4 3/2.2 3/1.1 4/3.4 4/1.1"],
        ["Open strings too", [4, 3, 2, 1].map((s) => `${s}/0.0 ${s}/1.1 ${s}/2.2 ${s}/3.4`).join(" ")],
        ["And down", [1, 2, 3, 4].map((s) => `${s}/3.4 ${s}/2.2 ${s}/1.1 ${s}/0.0`).join(" ")],
        ["A line that needs it", "4/1.1 4/1.1 3/0.0 3/3.4 2/3.4 3/3.4 3/0.0 4/1.1 4/3.4 4/3.4 3/2.2 2/0.0 4/1.1*4"],
      ]), 50, 105, ["The ring finger rides along next to the pinky and helps it press.", "Double bass players have done it this way for centuries."], 1],
    [2, "b-bossa", "Soft shoes", "A gentle bossa pulse: long, short, long, short. Then a small step that leads into each new chord.",
      J(0.5, [
        ["Get the pulse", times(boss(4, 5), 2)],
        ["Two new chords", `${boss(3, 5)} ${boss(3, 7)}`],
        ["Around once", `${boss(4, 5)} ${boss(3, 5)} ${boss(3, 7)} ${boss(4, 5)}`],
        ["Lead into each one", "4/5.1*3 3/7.3 3/7.3*3 3/4.1 3/5.1*3 2/7.3 2/7.3*3 3/6.2 3/7.1*3 2/9.3 2/9.3*3 4/4.1 4/5.1*8"],
      ]), 60, 140, ["Keep it soft. It should feel like walking barefoot.", "The short notes belong to the long note that follows them."], 1],
    [2, "b-find", "Find them all", "The same note lives in many places. Find every A, every D and every E without stopping.",
      J(0.5, [
        ["Every A", "4/5.1*2 3/0.0*2 2/7.3*2 1/2.1*2 3/12.1*2 1/14.3*2 2/7.1*2 4/5.1*2"],
        ["Every D", "3/5.1*2 2/0.0*2 4/10.1*2 1/7.1*2 2/12.1*2 1/7.1*2 4/10.1*2 3/5.1*2"],
        ["Every E", "4/0.0*2 3/7.1*2 2/2.1*2 1/9.1*2 4/12.1*2 2/14.3*2 1/9.1*2 4/0.0*2"],
        ["All three, quicker", "4/5.1 4/5.1 2/7.3 2/7.3 3/5.1 3/5.1 1/7.3 1/7.3 3/7.1 3/7.1 1/9.3 1/9.3 4/5.1*4"],
      ]), 45, 100, ["Say the note’s name out loud each time.", "The dots at frets 5, 7, 9 and 12 are your street signs."], 1],

    [3, "b-minor", "A minor scale", "The full seven notes. Darker and more of a story than the pentatonic.",
      J(0.5, [
        ["Up and down", "4/5.1 4/7.3 4/8.4 3/5.1 3/7.3 3/8.4 2/5.1 2/7.3 2/7.3 2/5.1 3/8.4 3/7.3 3/5.1 4/8.4 4/7.3 4/5.1"],
        ["Skip one, going up", "4/5.1 4/8.4 4/7.3 3/5.1 4/8.4 3/7.3 3/5.1 3/8.4 3/7.3 2/5.1 3/8.4 2/7.3 2/5.1 3/7.3 2/7.3*2"],
        ["Skip one, coming down", "2/7.3 3/8.4 2/5.1 3/7.3 3/8.4 3/5.1 3/7.3 4/8.4 3/5.1 4/7.3 4/8.4 4/5.1 4/5.1*4"],
        ["Make it a tune", "4/5.1*2 4/8.4 4/7.3 4/5.1 3/7.3 3/5.1*2 3/8.4*2 3/7.3 3/5.1 4/8.4 4/7.3 4/5.1*2"],
      ]), 55, 115, ["The hand stays in one place. Only fingers move.", "Fret 8 on the A string is the sad note. Let it be sad."], 1],
    [3, "b-slides", "Glide", "Arrive at a note from below, like a singer does. Nothing sounds more like a bass.",
      J(0.5, [
        ["Into the note", "4/3.1 4/5.1s*3 4/3.1 4/5.1s*3 3/3.1 3/5.1s*3 3/5.1 3/7.1s*3"],
        ["Along one string", "2/5.1 2/7.1s 2/9.1s 2/7.1s 2/5.1s*2 2/7.3 2/5.1 2/9.1 2/12.1s 2/9.1s*2 2/7.1s 2/5.1s 2/5.1*2"],
        ["Join two places", "4/5.1 4/8.4 3/5.1 3/7.1s 3/10.4 2/7.1 2/10.4 1/7.1 1/9.3 1/7.1 2/10.4 2/7.1 3/10.4 3/7.1 3/5.1s 4/8.4"],
        ["All the way up", "4/5.1 4/8.4 3/5.1 3/7.1s 3/10.4 2/7.1 2/10.1s 2/12.3 1/9.1 1/12.4 1/14.4s 1/12.4s 1/14.4s*4"],
      ]), 50, 105, ["Keep pressing while you move, or the note dies on the way.", "The slide starts right on the beat. The arriving is the music."], 1],
    [3, "b-blues", "One note more", "The pentatonic with one extra note in the middle that growls. Pass through it. Don’t move in.",
      J(0.5, [
        ["Find it", "4/5.1 4/8.4 3/5.1 3/6.2 3/7.3 2/5.1 2/7.3 1/5.1 1/7.3 1/8.4 1/7.3 1/5.1 2/7.3 2/5.1 3/7.3 3/6.2"],
        ["Hammer through it", "3/5.1 3/6.2h 3/7.3h 2/5.1 2/7.3*2 2/5.1 3/7.3 3/6.2 3/5.1p 4/8.4 4/5.1 4/8.4 3/5.1 4/5.1*2"],
        ["A riff", "4/5.1 4/5.1 4/8.4 3/5.1 3/6.2 3/5.1 4/8.4 4/5.1 4/5.1 4/5.1 2/5.1 2/7.3 3/7.3 3/6.2 3/5.1 4/8.4"],
        ["On the thin strings", "1/8.4*2 1/7.3 1/5.1 2/7.3*2 1/5.1 1/7.3 1/8.4 1/7.3 1/5.1 2/7.3 2/7.3*4"],
      ]), 55, 120, ["The extra note is fret 6 on the A string and fret 8 on the G string.", "The hammered notes should be as loud as the plucked ones."], 1],
    [3, "b-dorian", "Brighter minor", "A minor scale with one note raised. It’s sad, but it’s going out tonight. Soul and funk love it.",
      J(0.5, [
        ["Up and down", "4/5.1 4/7.3 4/8.4 3/5.1 3/7.3 2/4.1 2/5.2 2/7.4 2/7.4 2/5.2 2/4.1 3/7.3 3/5.1 4/8.4 4/7.3 4/5.1"],
        ["The bright note", "4/5.1*2 2/4.1 2/5.2 2/7.4*2 2/5.2 2/4.1 3/7.3 3/5.1 4/8.4 4/7.3 4/5.1*4"],
        ["Two chords", "4/5.1*2 4/5.1 3/7.3 2/5.2 2/4.1 3/7.3*2 3/5.1*2 3/5.1 2/7.3 1/5.1 2/7.3 2/4.1*2"],
        ["And home", "4/5.1*2 2/7.4 2/5.2 2/4.1 3/7.3 3/5.1 4/8.4 4/7.3 4/8.4 4/5.1*6"],
      ]), 55, 115, ["The bright note is fret 4 on the D string. Reach back for it with the index finger.", "This scale is called dorian. It’s in the Scales tab too."], 1],
    [3, "b-legato", "One pluck, three notes", "Pluck a string once and hammer the other two. Coming back, pull them off.",
      J(1 / 3, [
        ["Thick strings", times(`${ham(B3[0])} ${ham(B3[1])} ${pul(B3[1])} ${pul(B3[0])}`, 2)],
        ["Thin strings", times(`${ham(B3[2])} ${ham(B3[3])} ${pul(B3[3])} ${pul(B3[2])}`, 2)],
        ["All four", `${B3.map(ham).join(" ")} ${[...B3].reverse().map(pul).join(" ")}`],
        ["And land", `${ham(B3[0])} ${ham(B3[1])} ${ham(B3[2])} ${pul(B3[2])} ${pul(B3[1])} 4/5.1*9`],
      ]), 45, 95, ["Hammer from close to the string. Height only makes it late.", "Bass strings are heavy. Take a break when your forearm gets warm."], 1],
    [3, "b-happy", "The happy five", "The major pentatonic. Leave two notes out of a major scale and nothing can go wrong.",
      J(0.5, [
        ["Up and down", "4/5.2 4/7.4 3/4.1 3/7.4 2/4.1 2/7.4 1/4.1 1/6.3 1/6.3 1/4.1 2/7.4 2/4.1 3/7.4 3/4.1 4/7.4 4/5.2"],
        ["Two steps up, one back", "4/5.2 3/4.1 4/7.4 3/7.4 3/4.1 2/4.1 3/7.4 2/7.4 2/4.1 1/4.1 2/7.4 1/6.3 1/4.1 2/7.4 2/4.1 3/7.4"],
        ["A soul line", "4/5.2*2 4/5.2 4/7.4 3/4.1*2 3/7.4 2/4.1 3/5.2*2 3/5.2 3/7.4 2/4.1*2 2/7.4 1/4.1"],
        ["And home", "2/7.4 2/4.1 3/7.4 2/4.1 3/7.4 3/4.1 4/7.4 3/4.1 4/5.2*8"],
      ]), 55, 120, ["Index, middle, ring and pinky each keep their own fret, from 4 to 7.", "Try the soul line with short notes, then with long ones."], 1],

    [4, "b-gears", "Change gears", "The same few notes at two, three and four a beat. The beat stays put and only your hands speed up.",
      J(0.5, [
        ["Two a beat", times("4/5.1 4/8.4 3/5.1 3/7.3 2/5.1 3/7.3 3/5.1 4/8.4", 2)],
        ["Three a beat", times("4/5.1 4/8.4 3/5.1 3/7.3 3/5.1 4/8.4", 4), 1 / 3],
        ["Four a beat", times("4/5.1 4/8.4 3/5.1 3/7.3 2/5.1 3/7.3 3/5.1 4/8.4", 4), 0.25],
        ["Back to three", times("4/5.1 4/8.4 3/5.1 3/7.3 3/5.1 4/8.4", 2), 1 / 3],
        ["Back to two", "4/5.1 4/8.4 3/5.1 3/7.3 3/5.1 4/8.4 4/5.1*2"],
      ]), 45, 95, ["Your foot keeps the same time from start to finish.", "At three a beat, the plucking finger that starts each beat keeps changing. Let it."], 1],
    [4, "b-disco", "Octave chase", "Low, high, low, high, and the floor fills up. A stamina test that people can dance to.",
      J(0.25, [
        ["Two and two", times("4/5.1 4/5.1 2/7.3 2/7.3", 8)],
        ["Back and forth", times("4/5.1 2/7.3", 16)],
        ["Follow the chords", `${times("4/1.1 4/1.1 2/3.3 2/3.3", 4)} ${times("4/3.1 4/3.1 2/5.3 2/5.3", 4)}`],
        ["With a gallop", `${times("4/5.1*2 2/7.3 2/7.3", 6)} 4/5.1*8`],
      ]), 50, 110, ["Index finger plucks low, middle finger plucks high.", "Lift the fretting hand slightly after each note to keep it short."], 1],
    [4, "b-creep", "Fast creep", "Half steps at four notes a beat, always heading somewhere.",
      J(0.25, [
        ["A to D to E", `${times("4/5.1", 12)} 3/2.1 3/3.2 3/4.3 3/4.3 ${times("3/5.1", 12)} 3/5.1 3/5.1 3/6.2 3/6.2`],
        ["E, and back to A", `${times("3/7.1", 12)} 4/8.4 4/7.3 4/6.2 4/6.2 ${times("4/5.1", 16)}`],
        ["Climb in pairs", twice("4/5.1 4/6.2 4/7.3 4/8.4 3/5.1 3/6.2 3/7.3 3/8.4 2/5.1 2/6.2 2/7.3 2/8.4 2/7.3 2/6.2 2/5.1 3/8.4")],
        ["Slide down home", `${twice("3/7.3 3/6.2 3/5.1 4/8.4 4/7.3 4/6.2 4/5.1")} 4/5.1*2 ${times("4/5.1 4/5.1 2/7.3 4/5.1", 2)} 4/5.1*8`],
      ]), 45, 95, ["Play the repeated notes lightly and save your strength for the climbs.", "If the plucking hand gets tight, stop, breathe and drop ten beats."], 1],
    [4, "b-sixes", "Rolling sixes", "Six notes that start over before the beat does, so the accent keeps moving.",
      J(0.25, [
        ["On top", times("1/7.3 1/5.1p 2/7.3 2/5.1p 3/7.3 2/5.1", 2) + " 1/7.3 1/5.1p 2/7.3 2/5.1p"],
        ["Low strings", times("2/7.3 2/5.1p 3/7.3 3/5.1p 4/8.4 3/5.1", 2) + " 2/7.3 2/5.1p 3/7.3 3/5.1p"],
        ["All the way down", "1/7.3 1/5.1p 2/7.3 2/5.1p 3/7.3 3/5.1p 4/8.4 4/5.1p 4/5.1*8"],
        ["Now climb", times("4/5.1 4/8.4h 3/5.1 3/7.3h 2/5.1 3/7.3", 2) + " 4/5.1 4/8.4h 3/5.1 3/7.3h"],
        ["Climb higher", times("3/5.1 3/7.3h 2/5.1 2/7.3h 1/5.1 2/7.3", 2) + " 3/5.1 3/7.3h 2/5.1 2/7.3h"],
        ["At the twelfth fret", times("1/14.3 1/12.1p 2/14.3 2/12.1p 3/15.4 2/12.1", 2) + " 1/14.3 1/12.1p 2/14.3 2/12.1p"],
        ["Down and out", "1/14.3 1/12.1p 2/14.3 2/12.1p 3/15.4 3/12.1p 4/15.4 4/12.1p 3/12.1 3/15.4h 3/12.1p 4/15.4 3/12.1*4"],
        ["Home", "4/5.1 4/8.4h 3/5.1 3/7.3h 2/5.1 2/7.3h 1/5.1 1/7.3h 2/7.3*8"],
      ]), 40, 85, ["Tap your foot on the beat even though the pattern ignores it.", "Lean on the first of every six and feel it drift."], 1],
    [4, "b-longrun", "The long run", "A minor, three notes on every string, four notes a beat. Up, down, and then in one breath.",
      J(0.25, [
        ["Up, then down", [...RUN, ...RUND.slice(1, 5), ...RUND, ...RUN.slice(1, 5)].join(" ")],
        ["Climb in fours", [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => RUN.slice(i, i + 4)).join(" ")],
        ["Fall in fours", [11, 10, 9, 8, 7, 6, 5, 4].flatMap((i) => [0, 1, 2, 3].map((k) => RUN[i - k])).join(" ")],
        ["In one breath", `${[...RUN, ...RUND.slice(1, 11)].join(" ")} 4/5.1*10`],
      ]), 40, 85, ["The two thin strings need a bigger stretch. Let your thumb slide down to help.", "Speed comes from how close the fingers stay to the strings."], 1],
    [4, "b-stopgo", "Stop and go", "Funk in E: a long note, a jump, a quick answer. The holes make it dance.",
      J(0.25, [
        ["The groove", times(FNK, 2)],
        ["Add an answer", `${FNK} 3/7.1*3 3/7.1 1/9.3*2 3/7.1 3/7.1 1/7.1 2/9.3 2/7.1 3/10.4 3/7.1*4`],
        ["C, then D", "3/3.1*3 3/3.1 1/5.3*2 3/3.1 3/3.1 3/3.1*2 2/5.3 2/5.3 1/5.3*2 2/5.3*2 3/5.1*3 3/5.1 1/7.3*2 3/5.1 3/5.1 3/5.1*2 2/7.3 2/7.3 3/6.2*4"],
        ["Home", `${FNK} 3/7.1 3/7.1 1/9.3 3/7.1 2/9.3 2/7.1 3/10.4 3/7.1 3/7.1*8`],
      ]), 50, 100, ["Count all four notes of every beat, even the ones you don’t play.", "Beat one is the boss. Everything else can be loose."], 1],

    [5, "b-sevenths", "Seven chords, one hand", "A full trip through a key in seventh chords. Learn these shapes and you can outline any song.",
      J(0.5, [
        ["Am7, Dm7, G7, Cmaj7", [V7.Am, V7.Dm, V7.G, V7.C].map(([a, b, c, d]) => `${a} ${b} ${c} ${d} ${c} ${b} ${a}*2`).join(" ")],
        ["Fmaj7, Bm7♭5, E7, Am7", [V7.F, V7.B, V7.E, V7.Am].map(([a, b, c, d]) => `${a} ${b} ${c} ${d} ${c} ${b} ${a}*2`).join(" ")],
        ["Zigzag", [V7.Am, V7.Dm, V7.G, V7.C].map(([a, b, c, d]) => `${a} ${c} ${b} ${d} ${c} ${b} ${a}*2`).join(" ")],
        ["From the top down", [V7.F, V7.B, V7.E, V7.Am].map(([a, b, c, d]) => `${d} ${c} ${b} ${a} ${b} ${c} ${a}*2`).join(" ")],
      ]), 55, 120, ["Four notes a chord: root, third, fifth, seventh. The third and seventh carry the color.", "Say each chord’s name on beat one."], 1],
    [5, "b-chords", "Chords on a bass", "Three notes at once, with the middle left out so it doesn’t turn to mud.",
      J(0.5, [
        ["Hold them", B7.map((c) => `${c.join("+")}*4 ${c.join("+")}*2 ${c.join("+")}*2`).join(" ")],
        ["Roll them", B7.map(([a, b, c]) => times(`${a} ${b} ${c} ${b}`, 2)).join(" ")],
        ["Low note, then the top", B7.map(([a, b, c]) => `${a}*2 ${b}+${c} ${a}*2 ${b}+${c} ${a} ${b}+${c}`).join(" ")],
      ]), 50, 110, ["Thumb plays the low string, index and middle finger play the other two.", "Between the first two chords, the top finger doesn’t move at all."], 1],
    [5, "b-leaps", "Mind the gap", "Skip a string nearly every time, and land on the right one without looking.",
      J(0.25, [
        ["Small leaps", "4/5.1 4/8.4 2/5.1 2/7.3 4/8.4 4/5.1 2/7.3 2/5.1 3/5.1 3/7.3 1/5.1 1/7.3 3/7.3 3/5.1 1/7.3 1/5.1"],
        ["Bigger leaps", "4/5.1 1/5.1 4/8.4 1/7.3 3/5.1 1/5.1 3/7.3 1/7.3 4/5.1 2/7.3 4/8.4 2/5.1 3/5.1 1/7.3 3/7.3 1/5.1"],
        ["One note each", "4/5.1 2/5.1 3/7.3 1/5.1 2/7.3 3/5.1 1/7.3 2/5.1 4/8.4 2/7.3 3/5.1 1/7.3 2/5.1 3/7.3 2/5.1 3/5.1"],
        ["Keep the root going", "4/5.1 1/5.1 4/5.1 2/7.3 4/5.1 2/5.1 4/5.1 3/7.3 4/5.1 3/5.1 4/5.1 4/8.4 4/5.1*4"],
        ["The same on D", "3/5.1 1/7.3 3/5.1 1/5.1 3/5.1 2/7.3 3/5.1 2/5.1 3/5.1 3/8.4 3/5.1 2/5.1 3/5.1*4"],
        ["Outside strings", "4/5.1 1/5.2 4/5.1 1/5.2 4/7.1 1/7.2 4/7.1 1/7.2 4/8.1 1/9.2 4/8.1 1/9.2 4/7.1 1/7.2 4/7.1 1/7.2"],
        ["Come to rest", "4/5.1 1/5.1 2/7.3 3/7.3 4/8.4 1/5.1 2/5.1 3/5.1 4/5.1*8"],
      ]), 40, 80, ["Rest your plucking thumb on the string above the lowest one you need.", "Mute the skipped string with whatever finger is nearest."], 1],
    [5, "b-train", "Last train study", "Fourteen bars in D minor that use everything: a groove, a walk, a high melody, octaves and one long run.",
      J(0.5, [
        ["Groove", times("3/5.1*2 3/5.1 1/7.3 3/5.1 3/8.4 2/5.1 2/7.3 3/5.1*2 3/5.1 2/7.3 1/5.1 2/7.3 2/5.1 3/8.4", 2), 0.25],
        ["Walk", "4/6.2*2 3/5.1*2 3/8.4*2 2/7.3*2 4/8.2*2 3/7.1*2 3/10.4*2 3/7.1*2 4/5.2*2 3/4.1*2 3/7.4*2 2/5.2*2 3/5.1*4 3/5.1 3/8.4 2/7.3*2"],
        ["Melody up high", "1/14.4*3 1/12.2 1/10.1*2 1/12.3*2 1/9.1*3 1/10.2 1/7.1*4"],
        ["Octaves", "3/5.1+1/7.3*3 3/5.1+1/7.3 3/3.1+1/5.3*3 3/3.1+1/5.3 3/1.1+1/3.3*3 3/1.1+1/3.3 4/5.1+2/7.3*4"],
        ["The run", "3/5.1 3/7.3 3/8.4 2/5.1 2/7.3 2/8.4 1/5.1 1/7.3 1/7.3 1/5.1 2/8.4 2/7.3 2/5.1 3/8.4 3/7.3 3/5.1 4/5.1 4/6.2 4/8.4 3/5.1 3/7.3 3/8.4 2/5.1 2/7.3 2/8.4 2/7.3 2/5.1 3/8.4 3/7.3 3/5.1 4/8.4 4/6.2", 0.25],
        ["Home", "3/5.1*2 2/7.3*2 1/7.3*2 2/7.3*2 3/5.1*8"],
      ]), 50, 105, ["Learn it one part at a time. Options can loop just those bars.", "The walk is where people rush, right before the run. Sit back."], 1],
  ],
});

const C = {
  A7: [9, "7", "A7"], D7: [2, "7", "D7"], E7: [4, "7", "E7"], Am: [9, "m", "Am"], Dm: [2, "m", "Dm"], Em: [4, "m", "Em"], Bm: [11, "m", "Bm"],
  "F♯m": [6, "m", "F♯m"], G: [7, "", "G"], C: [0, "", "C"], D: [2, "", "D"], F: [5, "", "F"], A: [9, "", "A"], E: [4, "", "E"], "Bm7♭5": [11, "m7♭5", "Bm7♭5"],
};
const ch = (t) => t.split(" ").map((x) => C[x]);
const Q3 = 1 / 3;

// group name, then the licks to add to it
export const moreLicks = {
  guitar: {
    "Easy wins": [
      ["lk-porch", "Porch light", "Open strings, a slow evening, nowhere to be.",
        "3/0.0 3/2.2 2/0.0*2 2/3.3*2 2/0.0*2 2/1.1*2 1/0.0 2/1.1 3/0.0*4 3/0.0 3/2.2 2/0.0*2 2/3.3 1/0.0 2/3.3*2 2/3.3 3/2.2 4/0.0*6",
        0.5, ch("G C G D"), "ball", 7, 55, 105, ["Let the open strings ring into each other.", "Lovely on the Acoustic sound."]],
      ["lk-door", "Knock at the door", "A low riff that leaves a gap for the drums to answer.",
        "6/0.0*2 6/3.3 6/0.0 5/0.0 5/2.2 r*2 6/0.0*2 6/3.3 6/0.0 5/2.2 4/2.3 r*2 6/3.3*2 5/2.2 6/3.3 4/0.0*2 5/2.2*2 5/0.0*2 5/4.4 5/0.0 4/2.2*4",
        0.5, ch("Em Em G A"), "rock", 4, 60, 115, ["Stop the strings dead for the gaps. Silence is part of the riff."]],
      ["lk-echo", "Say it again, higher", "The same three notes in two places. The second time, it’s an answer.",
        "4/7.3 3/5.1 3/7.3*2 3/5.1*2 r*2 2/10.3 1/8.1 1/10.3*2 1/8.1*2 r*2 2/8.1 2/10.3 1/8.1*2 2/8.1*2 r*2 2/8.2 1/7.1 2/8.2*6",
        0.5, ch("Am F C G"), "rock", 9, 55, 105, ["Use the gap to move your hand. There’s plenty of time.", "Play the high one softer, like it comes from the next room."]],
      ["lk-tune", "Your first tune", "Eight bars near the nut. A whole melody with a beginning and an end.",
        "5/3.3 4/2.2 3/0.0*2 2/1.1*2 3/0.0*2 3/0.0 2/0.0 2/3.3*2 2/0.0*4 2/1.1 2/0.0 3/2.2*2 2/1.1*4 3/2.2 2/1.1 1/1.1*2 2/1.1*4 1/0.0*2 2/1.1 1/0.0 1/3.4*2 1/0.0*2 1/3.4*2 1/1.1 1/0.0 2/3.3*4 2/1.1 3/2.2 2/1.1*2 1/1.1*2 2/1.1*2 1/0.0 2/3.3 2/1.1*6",
        0.5, ch("C G Am F C G F C"), "ball", 0, 55, 110, ["Hum it first. Your fingers learn faster when your ear knows where they’re going.", "The highest note is in bar 5. Everything before it is on the way there."]],
    ],
    "Blues talk": [
      ["lk-hill", "House on the hill", "A small, sweet box higher up the neck where the blues gets kind.",
        "2/10.1*2 2/12.3 2/10.1*3 3/11.2*2 2/10.1 r*3 1/10.1*2 r 1/12.3b*3 1/10.1*3 2/10.1*3 2/12.3*2 2/10.1 3/11.2*2 2/10.1 2/10.1v*6 1/12.3*3 2/12.3*3 2/9.1*3 3/9.1*3",
        Q3, ch("A7 D7 A7 E7"), "shuf", 9, 50, 95, ["Your index finger sits on the root the whole time. Everything circles around it.", "Shake the long A slowly."]],
      ["lk-under", "Under the table", "The blues down on the thick strings, where nobody expects a solo.",
        "6/5.1*2 6/8.4c 5/5.1*2 5/6.2 5/7.3*3 r*3 5/7.3*2 5/6.2p 5/5.1*2 6/8.4 6/5.1*3 r*3 5/5.2*2 4/4.1 4/7.4*2 4/4.1 5/5.2*3 r*3 6/8.4*2 6/5.1 5/4.1*2 5/5.2 6/5.2*6",
        Q3, ch("A7 A7 D7 A7"), "shuf", 9, 50, 100, ["Pick close to the bridge for more bite.", "Bar 3 spells out the D chord. Hear how it fits the band."]],
      ["lk-bus", "Midnight bus", "A minor blues, slow, with the streetlights going by.",
        "1/5.1*3 2/8.4 2/5.1*4 2/6.2*3 2/5.1 3/7.3*4 4/6.2 3/4.1 2/5.2*2 2/3.1*4 3/5.1*2 4/7.3v*6",
        0.5, ch("Am Dm E7 Am"), "ball", 9, 50, 90, ["Bar 3 leaves the box to follow the chord. Move early.", "Fewer notes, more weight on each."]],
      ["lk-twelve", "Twelve bars, one story", "A whole blues solo. One idea, repeated and bent until it means something.",
        "r*3 3/5.1*2 3/7.3 2/5.1*3 r*3 r*3 2/5.1*2 2/8.4 2/5.1*3 r*3 r*3 3/5.1*2 3/7.3 2/5.1*2 2/8.4 1/5.1*3 1/8.4c*3 1/5.1*3 2/8.4*2 2/5.1 r*3 r*3 3/5.1*2 3/7.3 2/7.3*3 r*3 r*3 2/7.3*2 2/5.1 3/7.3*3 r*3 r*3 3/5.1*2 3/7.3 2/5.1*2 2/8.4 1/5.1*3 1/5.1v*6 r*6 1/7.3*3 2/9.4*3 2/5.1*3 r*3 1/5.1*3 2/7.3*3 3/7.3*3 r*3 3/7.3b*3 3/5.1*2 4/7.3 4/7.3*3 r*3 5/7.3*3 4/6.2*3 3/7.4*3 r*3",
        Q3, ch("A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7"), "shuf", 9, 55, 110, ["Say it, say it again, then answer it. Blues singers do exactly this with words.", "In bars 5 and 6 one note changes to fit the new chord. That one note is the difference between lost and wise."]],
    ],
    "Sweet and soulful": [
      ["lk-window", "By the window", "Hold an open chord and let one finger hammer inside it. Instant songwriter.",
        "5/3.3 4/0.0 4/2.2h 3/0.0 2/1.1*2 1/0.0*2 6/3.3 5/0.0 5/2.2h 3/0.0 2/0.0*2 2/3.4*2 5/0.0 3/0.0 3/2.3h 2/1.1 1/0.0*2 2/1.1*2 4/3.3 3/0.0 3/2.2h 2/1.1 1/1.1*2 2/1.1*2",
        0.5, ch("C G Am F"), "ball", 0, 55, 110, ["Lift only the finger that hammers. The rest of the chord stays down.", "Try it with your fingers instead of a pick."]],
      ["lk-river", "Slow river", "Two notes at a time, a third apart, drifting up the neck and back.",
        "3/4.2+2/3.1*3 3/5.1+2/5.1 3/7.1+2/7.1*4 3/9.2+2/8.1*4 3/5.1+2/5.1*4 3/9.2+2/8.1*2 3/12.1+2/12.1*4 3/9.2+2/8.1*2 3/7.1+2/7.1*8",
        0.5, ch("G C Em D"), "ball", 7, 50, 95, ["Only two shapes: flat, and slanted by one fret.", "Slide between them and let the notes smear a little."]],
      ["lk-corner", "Round the corner", "Bright, warm, and never in a hurry. Every phrase lands on the chord.",
        "3/9.1 3/11.3 2/10.2*2 1/9.1*2 2/10.2*2 1/9.1*2 2/12.4 2/10.2 3/11.3*4 3/11.3 2/10.2 2/12.4*2 2/10.2*4 1/12.4*2 1/9.1 2/10.2 2/12.4v*4",
        0.5, ch("A F♯m D E"), "ball", 9, 55, 105, ["Your hand never leaves frets 9 to 12.", "Hammer or slide into any note you like. This one wants to be decorated."]],
      ["lk-letter", "Letter home", "Eight bars in D, high and singing. Give it to someone.",
        "2/7.1*3 2/10.4 2/7.1*4 1/9.3*3 1/7.1 2/10.4*4 1/7.1*3 2/10.4 2/7.1*4 2/8.2*2 1/7.1*2 1/10.4*4 1/10.4*2 1/9.3 1/7.1 2/10.4*4 1/9.3 1/7.1 2/10.4*2 1/9.3*4 1/7.1*2 2/10.4 2/8.2 3/7.1*4 2/7.1 3/9.3 3/7.1v*6",
        0.5, ch("D A Bm G D A G D"), "ball", 2, 50, 95, ["Shape it like a sentence: rise until bar 4, then let it fall.", "Shake the long notes, but wait a moment before you start."]],
    ],
    Rock: [
      ["lk-engine", "Engine room", "A sixteenth-note riff on open strings. Small moves, big noise.",
        "6/0.0*2 6/0.0 6/0.0 6/3.3*2 6/0.0*2 5/0.0*2 5/2.2*2 4/0.0*2 5/2.2*2 6/3.2*2 6/3.2 6/3.2 5/2.1*2 6/3.2*2 4/0.0*2 5/2.1*2 6/3.2*4 6/0.0*2 6/0.0 6/0.0 6/3.3*2 6/0.0*2 5/0.0*2 5/2.2*2 4/0.0*2 5/2.2*2 5/0.0*2 5/0.0 5/0.0 4/2.2*2 5/0.0*2 5/4.4*2 5/0.0*2 4/2.2*4",
        0.25, ch("Em G Em A"), "rock", 4, 50, 100, ["Mute with the edge of your picking hand and let the accents open up.", "Distorted sound, of course."]],
      ["lk-siren", "Siren", "Big bends way up at the twelfth fret. Four bars, almost no notes, maximum drama.",
        "2/15.3b*4 2/12.1*2 3/12.1*2 1/12.1*2 1/15.4*2 1/12.1*4 2/15.3*2 2/12.1*2 3/12.1*4 3/14.3*2 4/12.1*2 3/14.3v*4",
        0.5, ch("Em C G D"), "rock", 4, 55, 105, ["Push the bend with three fingers and turn your wrist, like opening a jar.", "Check the bent note against fret 17 on the same string. They should match."]],
      ["lk-roll", "Jukebox", "Two strings at once and a cheeky bend. Early rock and roll in four bars.",
        "2/5.1+1/5.1 r 2/5.1+1/5.1 2/5.1+1/5.1 3/7.3b*2 2/5.1+1/5.1*2 3/7.1+2/7.1 r 3/7.1+2/7.1 3/7.1+2/7.1 3/9.3*2 3/7.1+2/7.1*2 2/5.1+1/5.1 r 3/7.3 3/5.1 4/7.3*4 3/9.1+2/9.1 r 3/9.1+2/9.1 r 3/9.1+2/9.1*4",
        0.5, ch("A D A E"), "rock", 9, 70, 150, ["One flat finger plays both strings.", "Dig in. Polite doesn’t work here."]],
      ["lk-highway", "Highway lights", "An eight-bar solo that starts low, climbs past the twelfth fret and tumbles home.",
        "3/7.3b*2 2/5.1*2 1/5.1*4 1/8.4*2 1/5.1*2 2/6.2*4 2/5.1*2 2/8.4*2 1/8.4*4 1/7.1 1/10.4 1/7.1*2 2/8.2*4 3/14.3 2/13.2 1/12.1*6 1/13.1*2 2/13.1*2 3/14.2*4 3/12.1 2/13.2 1/12.1*2 1/15.4*4 %4 1/15.4 1/12.1p 2/15.4 2/12.1p 3/14.3 3/12.1p 4/14.3 4/12.1 %2 3/12.1v*4",
        0.5, ch("Am F C G Am F C G"), "rock", 9, 55, 110, ["The big jump comes after bar 4. The long note before it gives you time.", "The last bar is twice as fast. Practice it alone, then bolt it on."]],
    ],
    "Show off, tastefully": [
      ["lk-cascade", "Cascade", "Three notes, falling, over and over, while the chords walk down underneath.",
        `${times("1/12.4 1/8.1p 2/10.3", 4)} ${times("1/10.4 1/7.1p 2/8.2", 4)} ${times("1/8.4 1/5.1p 2/6.2", 4)} ${times("1/7.4 1/4.1p 2/5.2", 3)} 2/5.2*3`,
        Q3, ch("Am G F E"), "ball", 9, 55, 125, ["Hold the shape and let the notes overlap.", "Only the first note of each three gets a real pick stroke. The others fall out."]],
      ["lk-ladder", "Ladder", "Climb in fours, bend at the top, then spell your way back down through the chords.",
        "5/5.1 5/7.3 4/5.1 4/7.3 5/7.3 4/5.1 4/7.3 3/5.1 4/5.1 4/7.3 3/5.1 3/7.3 4/7.3 3/5.1 3/7.3 2/5.1 3/5.1 3/7.3 2/5.1 2/8.4 3/7.3 2/5.1 2/8.4 1/5.1 2/5.1 2/8.4 1/5.1 1/8.4 1/8.4b*4 1/10.4*2 1/7.1 2/8.2 1/7.1*2 2/8.2 3/7.1 2/8.2*2 3/7.1 4/9.3 3/7.1*4 3/9.3 2/10.4 1/8.2 2/10.4 3/9.3*2 4/10.4 4/7.1 4/7.1v*8",
        0.25, ch("Am F G Am"), "rock", 9, 40, 85, ["The climb is one pattern moved along. Learn four notes and you have most of it.", "The bend is the top of the ladder. Stay there a second."]],
      ["lk-stones", "Old stones", "Eight chords that each fall into the next, like something played in a cathedral.",
        "4/7.3 3/5.1 2/5.1 1/5.1 1/8.4 1/5.1 2/5.1 3/5.1 5/5.1 4/7.3 3/7.3 2/6.2 1/5.1 2/6.2 3/7.3 4/7.3 6/3.1 5/5.3 4/5.3 3/4.2 2/3.1 3/4.2 4/5.3 5/5.3 5/3.1 4/5.3 3/5.3 2/5.3 1/3.1 2/5.3 3/5.3 4/5.3 4/3.1 3/5.3 2/6.4 1/5.3 2/6.4 3/5.3 2/6.4 3/5.3 5/2.1 4/3.2 3/2.1 2/3.3 3/2.1 4/3.2 3/2.1 4/3.2 4/2.2 3/1.1 2/0.0 1/0.0 2/3.4 2/0.0 3/1.1 4/2.2 5/0.0 4/2.2 3/2.3 2/1.1 1/0.0*4",
        0.5, ch("Am Dm G C F Bm7♭5 E7 Am"), "ball", 9, 60, 140, ["Hold each shape for the whole bar and let it ring.", "Once it’s easy, try it at double the goal. It turns into something else."]],
    ],
  },
  bass: {
    0: [
      ["lk-b-chords", "Up the stairs", "Root, root, third, fifth. You’re spelling out the chords for everyone else.",
        "4/3.2*3 4/3.2 3/2.1*2 3/5.4*2 4/0.0*3 4/0.0 4/3.3*2 3/2.2*2 3/3.2*3 3/3.2 2/2.1*2 2/5.4*2 3/5.2*3 3/5.2 2/4.1*2 2/7.4*2",
        0.5, ch("G Em C D"), "rock", 7, 60, 120, ["The same hand shape works on G, C and D.", "Lean on the first note of each bar."]],
      ["lk-b-lamp", "Lamplight", "Long roots, and two small notes to show the way to the next chord.",
        "3/0.0*4 2/2.2*2 1/2.3*2 4/1.1*4 3/3.3*2 2/3.4*2 3/3.2*4 2/2.1*2 2/5.4*2 4/3.1*4 3/5.3*2 2/5.4*2",
        0.5, ch("Am F C G"), "ball", 9, 50, 100, ["Let the first note fill half the bar before you move.", "Soft and round. Pluck over the end of the neck."]],
    ],
    1: [
      ["lk-b-steps", "Sixteen steps", "Funk is mostly holes. Count them, then play around them.",
        "4/0.0*2 4/0.0 r 2/2.1 r 4/0.0 r 3/2.1*2 2/0.0 r 2/2.1*2 4/0.0*2 4/0.0*2 4/0.0 r 2/2.1 r 4/0.0 r 4/3.2*2 3/0.0 3/1.1 3/2.2*2 4/0.0*2 3/0.0*2 3/0.0 r 1/2.1 r 3/0.0 r 2/2.1*2 1/0.0 r 1/2.1*2 3/0.0*2 4/0.0*2 4/0.0 r 2/2.1 r 4/0.0 r 4/3.2*2 3/0.0 3/1.1 3/2.2*2 4/0.0*2",
        0.25, ch("Em Em A7 Em"), "funk", 4, 50, 100, ["Stop the open strings with your fretting hand or they’ll fill the holes.", "Count sixteen small steps in every bar until you stop needing to."]],
      ["lk-b-sing", "Sing up high", "The bass takes the melody. Four bars nobody expects.",
        "1/9.1*3 1/12.4 1/9.1*4 1/10.2*3 1/9.1 2/10.2*4 1/12.4*3 1/9.1 2/10.2*4 2/12.4*2 1/12.4*2 2/9.1*4",
        0.5, ch("Am F C G"), "ball", 9, 50, 100, ["Pluck a bit harder than usual and let the notes bloom.", "Get back down low in time for whatever comes next."]],
      ["lk-b-boogie", "Twelve-bar boogie", "The big, rolling line under a thousand blues songs. One shape, three places.",
        (() => {
          const up = (s, f) => `${s}/${f}.2*2 ${s - 1}/${f - 1}.1*2 ${s - 1}/${f + 2}.4*2 ${s - 2}/${f - 1}.1*2`,
            dn = (s, f) => `${s - 2}/${f}.2*2 ${s - 2}/${f - 1}.1*2 ${s - 1}/${f + 2}.4*2 ${s - 1}/${f - 1}.1*2`,
            a = up(4, 5), b = dn(4, 5), c = up(3, 5);
          return [a, b, a, b, c, dn(3, 5), a, b, up(3, 7), c, a, up(3, 7)].join(" ");
        })(),
        0.5, ch("A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7"), "shuf", 9, 80, 170, ["Learn the shape on A. Then it’s the same thing one string over.", "Even and heavy, like a train that isn’t late."]],
    ],
  },
};

// [the step it follows, id, title, what to do, what it plays, tips]
const L = (l, g) => ({ l, g, band: 1 });
const song = (id, part) => ({ x: 1, go: "song", song: id, part, lab: "Open the song" });
export const moreSteps = {
  guitar: [
    ["campstrum", "sg1", "Play a whole song", "First light, from the first bar to the last, with a band behind you. Everything in it is something you can already do.", song("first", "r"), ["Start at 50%. Tap a part of the song to loop it until it feels easy.", "When it holds together at 75%, you’re playing a song."]],
    ["jam1", "sg2", "Take the lead", "Cold coffee, a twelve-bar blues. You play the tune and the solo.", song("coffee", "l"), ["The same call keeps coming back, so learn that first.", "In the stops the whole band waits for you."]],
    ["write", "sg3", "Be the rhythm section", "Rust and neon. A palm-muted riff, big choruses, two and a half minutes of holding it together.", song("rust", "r"), ["Rest the side of your hand by the bridge for the muted notes."]],
    ["jam2", "sg4", "Sing it on the guitar", "Rust and neon again, but now you play the melody and the solo.", song("rust", "l"), ["Loop the solo two bars at a time. You can pick the bars under Options."]],
    ["three", "sg5", "Get funky", "Loose change. Tiny chords, scratches in between, and a line the whole band plays together.", song("change", "r"), ["Keep the hand swinging in sixteenths. Most of them are only scratches."]],
    ["jz6", "sg6", "A song for after midnight", "Velvet hour, a bossa from start to finish. Learn the chords first, then come back for the tune.", song("velvet", "r"), ["Bass note, then chord. Thumb and fingers work better here than a pick."]],
    ["song", "sg7", "The big one", "Black lantern. Gallops, taps, a fast run and a chorus that soars.", song("lantern", "l"), ["Nobody learns this in a day. Two bars at a time, half speed, every day."]],
    ["updown", "nut", "Notes by the nut", "Your first small tune, on the two thinnest strings.", { d: "nut", g: 70 }, ["Index finger on fret 1, ring finger on fret 3."]],
    ["emam", "ring", "Let it ring", "The same two chords, one string at a time.", { d: "ring", g: 75 }, ["Keep every finger down until the chord changes."]],
    ["band1", "threech", "The three-chord trick", "G, C and D. Take it slowly. These shapes are bigger than the first ones.", { d: "threech", g: 60 }, ["Move all your fingers at once, even if they land badly at first."]],
    ["threech", "lowroad", "Low road", "A riff on the thick strings, as a reward.", { d: "lowroad", g: 80 }, ["Pick a little harder than feels polite."]],
    ["walkdu", "longshort", "Long and short", "Same notes, four rhythms. Rhythm is what people remember.", { d: "longshort", g: 75 }, ["Say it out loud first: long, short short."]],
    ["l-hook", "door", "Knock at the door", "A low riff with holes in it.", L("lk-door", 75), ["Stop the strings dead for the gaps."]],
    ["weak", "tune1", "Your first tune", "Eight bars. A whole melody with a beginning and an end.", L("lk-tune", 70), ["Hum it before you play it."]],
    ["gc", "fold", "Folk picking", "G, D, Em and C, one string at a time.", { d: "fold", g: 70 }, ["Hold the full chord, even the strings you aren’t picking yet."]],
    ["campstrum", "boogie", "The boogie", "Two strings and two fingers that can go all night.", { d: "boogie", g: 90 }, ["The index finger stays. The ring finger comes and goes."]],
    ["boogie", "window", "By the window", "Decorate your chords with one moving finger.", L("lk-window", 75), ["Only lift the finger that hammers."]],
    ["pent2", "opent", "Down by the nut", "The same five-note sound with open strings.", { d: "opent", g: 80 }, ["Down, up, down, up, even when the string changes."]],
    ["slur", "glide", "Glide", "Slide between places instead of jumping.", { d: "slides", g: 70 }, ["Keep pressing while you slide."]],
    ["l-bend", "echo", "Say it again, higher", "One idea in two places on the neck.", L("lk-echo", 75), ["Use the gap to move."]],
    ["echo", "under", "Under the table", "A blues solo on the thick strings.", L("lk-under", 70), ["Hear how bar 3 follows the chord."]],
    ["l-low", "engine", "Engine room", "Your first sixteenth-note riff.", L("lk-engine", 65), ["Start at half the goal. Even comes before fast."]],
    ["gallop", "chug", "Chug and punch", "Tight muted notes, then a chord that jumps out.", { d: "chug", g: 70 }, ["Rest the edge of your picking hand by the bridge."]],
    ["chug", "jukebox", "Jukebox", "Early rock and roll, two strings at once.", L("lk-roll", 100), ["One flat finger plays both strings."]],
    ["barremove", "octs", "Octave runner", "The root of your barre chord, twice. A new way to see the neck.", { d: "octaves", g: 85 }, ["The string in between stays silent."]],
    ["blues7", "bus", "Midnight bus", "A slow minor blues.", L("lk-bus", 65), ["Fewer notes, more weight on each."]],
    ["box5", "boxes", "All five boxes", "Join them up, from fret 5 to fret 17.", { d: "boxes", g: 75 }, ["Loop one box at a time first."]],
    ["threes", "twelve", "Twelve bars, one story", "A whole blues solo from start to finish.", L("lk-twelve", 80), ["Say it, say it again, then answer it."]],
    ["l-double", "river", "Slow river", "Two notes at a time, all the way up the neck.", L("lk-river", 65), ["Only two shapes: flat, and slanted by one fret."]],
    ["fours", "trill", "Trills", "Pick once and let the other hand do the rest.", { d: "trills", g: 60 }, ["Same loudness on every note."]],
    ["l-machine", "sixes", "Rolling sixes", "A pattern that slips across the beat.", { d: "sixes", g: 70 }, ["Tap your foot on the beat and don’t let the pattern move it."]],
    ["three", "longrun", "The long run", "All six strings, one breath.", { d: "longrun", g: 65 }, ["Plan the shift on the thin strings."]],
    ["longrun", "siren", "Siren", "After all that speed: four bars with almost no notes.", L("lk-siren", 80), ["Check your bend against fret 17."]],
    ["jz2", "jzg", "The two notes that matter", "Two notes tell the whole story of a chord.", L("jz-guide", 100), ["Aim your solos at these notes."]],
    ["jz4", "jzb", "Comp through a jazz blues", "Twelve bars that get you into any jam session.", L("jz-bluescomp", 95), ["Learn the last four bars first."]],
    ["arp", "cascade", "Cascade", "Arpeggios that fall down the neck.", L("lk-cascade", 85), ["Hold the shape and let the notes overlap."]],
    ["sweep", "economy", "Follow through", "Let the pick fall from one string to the next.", { d: "economy", g: 80 }, ["One push, not two picks."]],
    ["trem", "stones", "Old stones", "Eight chords, each falling into the next.", L("lk-stones", 100), ["Hold each shape for the whole bar."]],
    ["l-follow", "highway", "Highway lights", "An eight-bar solo that covers the whole neck.", L("lk-highway", 80), ["Practice the last bar alone, then bolt it on."]],
    ["highway", "letter", "Letter home", "Slow, high and singing. Make someone feel something.", L("lk-letter", 70), ["Wait a moment before you shake a long note."]],
    ["letter", "drive", "Night drive study", "Fourteen bars with everything you’ve learned.", { d: "drive", g: 75 }, ["One part at a time. Options can loop just those bars."]],
  ],
  bass: [
    ["b-drive", "b-sg1", "Play a whole song", "First light, from the first bar to the last. Long notes, and everyone leans on you.", song("first"), ["Start at 50%. Tap a part of the song to loop it.", "When it holds together at 75%, you’re playing a song."]],
    ["b-country", "b-sg2", "A twelve-bar blues", "Cold coffee. Four even steps a bar, and a few stops where nobody plays but the guitar.", song("coffee"), ["Count out loud through the stops."]],
    ["b-jam", "b-sg3", "Double the riff", "Rust and neon. You and the guitar play the same line, so be exactly together.", song("rust"), ["Turn the notes off and see if you still lock in."]],
    ["b-write", "b-sg4", "Get funky", "Loose change. Short notes, deep gaps, and one line the whole band plays together.", song("change"), ["The first note of the bar is the one that counts."]],
    ["b-jz4", "b-sg5", "A song for after midnight", "Velvet hour, a bossa from start to finish.", song("velvet"), ["Long, short, long, short. Look one chord ahead."]],
    ["b-song", "b-sg6", "The big one", "Black lantern. Two minutes of gallop.", song("lantern"), ["Two fingers, strictly in turn. Stop when your arm gets tight."]],
    ["b-steady", "b-nut1", "Notes by the nut", "Open strings and the first three frets.", { d: "b-nut", g: 75 }, ["Hold each note until the next one starts."]],
    ["b-gap", "b-long", "Long and short", "One note, four rhythms.", { d: "b-rhythm", g: 80 }, ["Try to make the click disappear."]],
    ["b-drive", "b-stairs", "Up the stairs", "Spell out the chords for everyone else.", L("lk-b-chords", 80), ["The same shape works on G, C and D."]],
    ["b-mix", "b-creep", "Creep up on it", "Half steps that lead to the next root.", { d: "b-chroma", g: 85 }, ["The last note before the change is the one that pulls."]],
    ["b-slow", "b-lamp", "Lamplight", "Long roots, and two small notes to show the way.", L("lk-b-lamp", 70), ["Soft and round."]],
    ["b-blue", "b-neck", "Up the whole neck", "The five-note shape in four places.", { d: "b-boxes", g: 75 }, ["Look for the notes two places share."]],
    ["b-bounce", "b-steps", "Sixteen steps", "Funk is mostly holes.", L("lk-b-steps", 70), ["Stop the open strings or they’ll fill the holes."]],
    ["b-walking", "b-circ", "Round the circle", "Eight chords, each one pulling toward the next.", { d: "b-circle", g: 105 }, ["Learn one bar, then the join, then the next bar."]],
    ["b-blueswalk", "b-boog", "Twelve-bar boogie", "One shape, three places, all night long.", L("lk-b-boogie", 115), ["Even and heavy."]],
    ["b-runs", "b-engine", "Sixteenth engine", "Steady short notes with the root jumping out.", { d: "b-ghost", g: 70 }, ["Light hands go faster."]],
    ["b-study", "b-sing", "Sing up high", "The bass takes the melody.", L("lk-b-sing", 70), ["Let the notes bloom."]],
    ["b-sing", "b-bus", "Night bus study", "A groove, a walk, a melody, and a fast way home.", { d: "b-study", g: 75 }, ["One part at a time."]],
  ],
};
