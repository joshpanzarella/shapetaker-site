/* eslint-disable */
// Riff Gym's engine: drills, scales, chords, sound and drawing. Framework-free on purpose.
// mountRiffGym(root, options) fills root, runs the app, and returns { destroy }.
//   options.sounds  folder that holds the recordings (see docs/riff-gym.md)
//   options.store   optional account storage: { load(): Promise<[{ id, data }]>, save(id, data): Promise }
//   options.debug   exposes internals as window.__riffGym for the tests
import { markup } from "./markup";
import { REC } from "./recordings";
import { moreDrills, moreLicks, moreSteps } from "./more";
import { SONGS } from "./songs";

export function mountRiffGym(root, { sounds = "/riff-gym/sounds", store = null, debug = false } = {}) {
  root.innerHTML = markup;
  let dead = false,
    raf = 0;
  const life = new AbortController(),
    signal = life.signal,
    FONT = getComputedStyle(root.querySelector("#roll")).fontFamily;
  // a chosen lesson, drill or lick lands with the practice panel at the top: progress first, then the title
  const toTop = (el = root.querySelector(".tr")) =>
    el.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth",
    });
  // the space bar plays and stops, but the site's own links and buttons keep their keys
  const outside = (e) => e.target !== document.body && !root.contains(e.target);
  // places where the space bar belongs to the field
  const typing = ({ target: t }) =>
    /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === "INPUT" && !/^(bpm|goal)$/.test(t.id) && t.type !== "range");
  const $ = (i) => root.querySelector("#" + i),
    A = (q, r = root) => [...r.querySelectorAll(q)],
    FC = ["#ffffff", "#e5383b", "#2f7de1", "#ffc300", "#2fa84f"],
    INK = ["#14110c", "#fff", "#fff", "#14110c", "#fff"];
  let OP = [40, 45, 50, 55, 59, 64],
    NS = 6,
    D = [],
    L = [],
    vw = { ev: [], len: 4 };
  // ---- drill notation: string/fret.finger, joined with + for chords; suffix h p s d u = hammer, pull, slide, down, up; *n = longer
  const P = (txt, dur, ring) => {
    let b = 0;
    const ev = [];
    for (const t of txt.trim().split(/\s+/)) {
      const m = t.match(/^(.*?)([hpsdu]?)(?:\*(\d+))?$/),
        len = dur * (+m[3] || 1),
        k = Math.round(b / dur),
        x = m[2],
        n = m[1].split("+").map((q) => {
          const a = q.match(/(\d)\/(\d+)\.(\d)/);
          return [NS - a[1], +a[2], +a[3]];
        });
      ev.push({
        b,
        d: len,
        n,
        st:
          x === "h"
            ? "H"
            : x === "p"
              ? "P"
              : x === "d"
                ? "D"
                : x === "u"
                  ? "U"
                  : dur >= 1 || k % 2 === 0
                    ? "D"
                    : "U",
        sl: x === "s",
        ring,
      });
      b += len;
    }
    return { ev: link(ev), len: Math.round(b), min: dur };
  };
  // a slide knows how far it comes from, so it can be heard
  const link = (ev) => {
    ev.forEach((e, i) => {
      const w = i && e.sl && !e.from ? ev[i - 1].n.find((x) => x[0] === e.n[0][0]) : null;
      if (w && w[1] && e.n[0][1] && w[1] !== e.n[0][1]) e.from = w[1] - e.n[0][1];
    });
    return ev;
  };
  // an exercise in parts, so it changes every few bars. Each part: [label shown on the tab, notes, grid if different]
  const J = (dur, parts, ring) => {
    const ev = [],
      lab = [];
    let b = 0,
      min = dur;
    for (const [t, x, d = dur] of parts) {
      const p = P(x, d, ring);
      lab.push([b, t]);
      p.ev.forEach((e) => ev.push({ ...e, b: e.b + b }));
      b += p.len;
      min = Math.min(min, d);
    }
    return { ev: link(ev), len: b, min, lab };
  };
  // palm mute the single notes and let the chords ring
  const chunk = (d) => {
    d.ev.forEach((e) => (e.pm = e.n.length === 1));
    return d;
  };
  const T = (s, f, g) => `${s}/${f}.${g}`,
    W = (ss, fr, fi) => ss.map((s) => fr.map((f, i) => T(s, f, fi[i])).join(" ")).join(" "),
    X = (t, n) => Array(n).fill(t).join(" "),
    UP = [6, 5, 4, 3, 2, 1],
    DN = [1, 2, 3, 4, 5, 6];
  const Em = "6/0.0+5/2.2+4/2.3+3/0.0+2/0.0+1/0.0",
    As2 = "5/0.0+4/2.2+3/2.3+2/0.0+1/0.0",
    pw = (f) => `6/${f}.1+5/${f + 2}.3+4/${f + 2}.4`,
    eight = (c) => `${c}s ${X(c + "d", 7)}`;
  const F4 = [1, 2, 3, 4],
    R4 = [4, 3, 2, 1],
    fwd = (ss, f = 5) => W(ss, [f, f + 1, f + 2, f + 3], F4),
    bwd = (ss, f = 5) => W(ss, [f + 3, f + 2, f + 1, f], R4),
    // four fingers zigzagging over two strings
    zig = (a, b) => `${a}/5.1 ${b}/6.2 ${a}/7.3 ${b}/8.4`,
    zag = (a, b) => `${a}/8.4 ${b}/7.3 ${a}/6.2 ${b}/5.1`,
    idx = (a, i) => i.map((k) => a[k]).join(" "),
    shift = (a, n) => a.map((t) => t.replace(/\/(\d+)/, (_, f) => "/" + (+f + n)));
  const pent = [
      [6, 5, 1],
      [6, 8, 4],
      [5, 5, 1],
      [5, 7, 3],
      [4, 5, 1],
      [4, 7, 3],
      [3, 5, 1],
      [3, 7, 3],
      [2, 5, 1],
      [2, 8, 4],
      [1, 5, 1],
      [1, 8, 4],
    ].map((a) => T(...a)),
    rev = (a) => [...a].reverse();
  const maj = [
    [6, 5, 2],
    [6, 7, 4],
    [5, 4, 1],
    [5, 5, 2],
    [5, 7, 4],
    [4, 4, 1],
    [4, 6, 3],
    [4, 7, 4],
    [3, 4, 1],
    [3, 6, 3],
    [3, 7, 4],
    [2, 5, 2],
    [2, 7, 4],
    [1, 4, 1],
    [1, 5, 2],
  ].map((a) => T(...a));
  const n3 = [
    [6, [3, 5, 7], [1, 2, 4]],
    [5, [3, 5, 7], [1, 2, 4]],
    [4, [4, 5, 7], [1, 2, 4]],
    [3, [4, 5, 7], [1, 2, 4]],
    [2, [5, 7, 8], [1, 3, 4]],
    [1, [5, 7, 8], [1, 3, 4]],
  ].flatMap(([s, f, g]) => f.map((x, i) => T(s, x, g[i])));
  const four4 = (i) => pent.slice(i, i + 4),
    seq = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(four4),
    seqd = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((i) => rev(four4(i)));
  const ped = (a) => a.map((f) => `5/0.0 4/${f}.${{ 4: 1, 5: 2, 7: 4, 9: 1, 10: 2, 12: 4 }[f]}`).join(" ");
  const th = [
    "3/2.2+2/1.1",
    "3/4.2+2/3.1",
    "3/5.1+2/5.1",
    "3/7.1+2/7.1",
    "3/9.2+2/8.1",
    "3/11.2+2/10.1",
    "3/12.1+2/12.1",
  ];
  const gal = (n) => X(`${n}*2 ${n} ${n}`, 4),
    br = ([a, b, c, d]) => [a, b, c, d, c, b, c, b].join(" "),
    updn = (a) => [...a, ...rev(a).slice(1, -1)].join(" ") + ` ${a[0]}*2`;
  // three-string sweep: minor or major shape at fret f
  const sw = (f, M) =>
    M
      ? `3/${f + 1}.2d 2/${f}.1d 1/${f}.1d 1/${f + 4}.4h 1/${f}.1p 2/${f}.1u`
      : `3/${f}.1d 2/${f}.1d 1/${f}.1d 1/${f + 3}.4h 1/${f}.1p 2/${f}.1u`,
    // five-string sweep with the root on the A string
    sw5 = (f, M) =>
      M
        ? `5/${f}.1d 5/${f + 4}.4h 4/${f + 2}.3d 3/${f + 2}.3d 2/${f + 2}.3d 1/${f}.1d 1/${f + 5}.4h 1/${f}.1p 2/${f + 2}.3u 3/${f + 2}.3u 4/${f + 2}.3u 5/${f + 4}.4u`
        : `5/${f}.1d 5/${f + 3}.4h 4/${f + 2}.3d 3/${f + 2}.3d 2/${f + 1}.2d 1/${f}.1d 1/${f + 5}.4h 1/${f}.1p 2/${f + 1}.2u 3/${f + 2}.3u 4/${f + 2}.3u 5/${f + 3}.4u`,
    leap = (a) => idx(a, [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 5, 4, 3]);
  const Am2 = ["6/5.1", "6/8.4", "5/7.3", "4/7.3", "3/5.1", "2/5.1", "1/5.1", "1/8.4"],
    AM2 = ["6/5.2", "5/4.1", "5/7.3", "4/7.4", "3/6.3", "2/5.2", "1/5.1", "1/9.4"];
  const trm =
    "1/5.1 1/7.3 1/8.4 1/7.3 2/8.4 1/5.1 1/7.3 1/5.1 2/6.2 2/8.4 1/5.1 2/8.4 2/5.1 2/6.2 2/8.4 2/5.1"
      .split(" ")
      .map((n) => X(n, 4))
      .join(" ");
  const LV = {
    guitar: [
      ["First steps", "One note per beat. Get used to where everything is."],
      ["Down and up", "Two notes per beat, picking down then up."],
      ["Finger independence", "Teach each finger to move on its own."],
      ["Scales and slurs", "Real shapes, and notes you don’t have to pick."],
      ["Speed", "Four notes per beat, in short bursts first."],
      ["Advanced", "Arpeggios, sweeps, tremolo and wide picking."],
    ],
    bass: [
      ["First steps", "One note per beat. Get used to where everything is."],
      ["Steady eighths", "Two notes per beat, swapping index and middle finger."],
      ["Moving around", "Bigger shapes and trickier finger orders."],
      ["Scales and slurs", "Real shapes, and notes you don’t have to pluck."],
      ["Speed", "Four notes per beat, in short bursts first."],
      ["Advanced", "Building lines, and fast scales."],
    ],
  };
  const mk = {
    guitar: () => [
      [
        "open",
        "Open strings",
        "Four picks on each string, then two, then one, then you start skipping strings. No fretting hand at all.",
        J(1, [
          ["Four each", UP.map((s) => X(T(s, 0, 0), 4)).join(" ")],
          ["Two each", DN.map((s) => X(T(s, 0, 0), 2)).join(" ")],
          ["One each", "6/0.0 5/0.0 4/0.0 3/0.0 2/0.0 1/0.0 2/0.0 3/0.0 4/0.0 5/0.0 6/0.0*2"],
          ["Skip a string", [6, 4, 5, 3, 4, 2, 3, 1, 1, 3, 2, 4, 3, 5, 4, 6].map((s) => T(s, 0, 0)).join(" ")],
        ]),
        60,
        110,
        [
          "Rest your picking hand near the bridge and move from the wrist, not the elbow.",
          "Hold the pick firmly enough that it doesn’t turn, and no more.",
        ],
      ],
      [
        "walk1",
        "One finger per fret",
        "Frets 5 to 8, one finger each. The order changes every two bars.",
        J(1, [
          ["Up and back", fwd([3]) + " " + bwd([3])],
          ["Rock between two", "3/5.1 3/6.2 3/5.1 3/6.2 3/7.3 3/8.4 3/7.3 3/8.4"],
          ["Skip one", "3/5.1 3/7.3 3/6.2 3/8.4 3/8.4 3/6.2 3/7.3 3/5.1"],
          ["Next string", fwd([2]) + " " + bwd([2])],
        ]),
        60,
        110,
        [
          "Press right behind the fret, not in the middle of the gap.",
          "Leave each finger down as you add the next one.",
        ],
      ],
      [
        "walk6",
        "Four fingers, six strings",
        "The same four frets on every string, up and back. Then your fingers zigzag over two strings at once.",
        J(1, [
          ["Up", fwd(UP)],
          ["Back down", bwd(DN)],
          ["Two strings at once", `${zig(6, 5)} ${zig(4, 3)} ${zig(2, 1)} ${zag(1, 2)}`],
        ]),
        60,
        110,
        [
          "Keep your thumb behind the neck, roughly opposite your middle finger.",
          "Watch the pinky. It will try to fly away between notes.",
          "Coming down, the pinky leads. Set all four fingers first, then lift them one at a time.",
        ],
      ],
      [
        "chords",
        "Two easy chords",
        "Em and Asus2. Two bars each at first, then the changes come quicker.",
        J(1, [
          ["One strum a beat", X(Em, 8) + " " + X(As2, 8)],
          ["Let them ring", `${Em}*2 ${Em}*2 ${As2}*2 ${As2}*2`],
          ["Change twice as fast", `${Em} ${Em} ${As2} ${As2} ${Em}*4`],
        ]),
        60,
        120,
        [
          "It’s the same two-finger shape. Move both fingers over by one string.",
          "Skip the low E string on Asus2.",
        ],
        1,
      ],
      [
        "du1",
        "Down-up on open strings",
        "Down on the beat, up in between. Eight picks on a string at first, then you change strings on every note.",
        J(0.5, [
          ["Eight each", UP.map((s) => X(T(s, 0, 0), 8)).join(" ")],
          ["Four each", DN.map((s) => X(T(s, 0, 0), 4)).join(" ")],
          ["Two strings", X("6/0.0 5/0.0", 4) + " " + X("4/0.0 3/0.0", 4) + " " + X("2/0.0 1/0.0", 4)],
          ["Skip a string", [[6, 4], [5, 3], [4, 2], [3, 1]].map(([a, b]) => X(`${a}/0.0 ${b}/0.0`, 4)).join(" ")],
        ]),
        60,
        110,
        [
          "Keep the pick moving the same small distance both ways.",
          "Up strokes should be as loud as down strokes.",
        ],
      ],
      [
        "du2",
        "Down-up walk",
        "Frets 5 to 8 with down-up picking, four different ways.",
        J(0.5, [
          ["Up and back", [3, 2].map((s) => fwd([s]) + " " + bwd([s])).join(" ")],
          ["Pick each note twice", "3/5.1 3/5.1 3/6.2 3/6.2 3/7.3 3/7.3 3/8.4 3/8.4 2/8.4 2/8.4 2/7.3 2/7.3 2/6.2 2/6.2 2/5.1 2/5.1"],
          ["Start from the pinky", [3, 2].map((s) => bwd([s]) + " " + fwd([s])).join(" ")],
          ["Two strings", "3/5.1 2/5.1 3/6.2 2/6.2 3/7.3 2/7.3 3/8.4 2/8.4 2/8.4 3/8.4 2/7.3 3/7.3 2/6.2 3/6.2 2/5.1 3/5.1"],
        ]),
        60,
        110,
        ["Pick and finger should land at the same instant. If notes sound clipped, slow down."],
      ],
      [
        "spider",
        "The spider",
        "Up all six strings and back down. Then it crosses strings, and walks off up the neck.",
        J(0.5, [
          ["Up", fwd(UP)],
          ["Back down", bwd(DN)],
          ["Over two strings", `${zig(6, 5)} ${zig(5, 4)} ${zig(4, 3)} ${zig(3, 2)}`],
          ["And back", `${zag(1, 2)} ${zag(2, 3)} ${zag(3, 4)} ${zag(4, 5)}`],
          ["Walk up one string", fwd([3], 5) + " " + fwd([3], 6) + " " + fwd([3], 7) + " " + fwd([3], 8)],
        ]),
        60,
        110,
        [
          "String changes are where it falls apart. Look one string ahead.",
          "Going down, set all four fingers before you start the string.",
        ],
      ],
      [
        "power",
        "Power chord slides",
        "A5, C5, G5, D5. One bar each, then half a bar each, then with room to breathe.",
        J(0.5, [
          ["One bar each", [5, 8, 3, 10].map((f) => eight(pw(f))).join(" ")],
          ["Twice as fast", [5, 8, 3, 10].map((f) => `${pw(f)}s ${X(pw(f) + "d", 3)}`).join(" ")],
          ["Let them ring", `${pw(5)}s*3 ${pw(5)}d ${pw(8)}s*3 ${pw(8)}d ${pw(3)}s*3 ${pw(3)}d ${pw(5)}s*4`],
        ]),
        60,
        120,
        [
          "Keep the shape locked and slide it. Ease off the pressure, but don’t let go of the strings.",
          "Let your index finger rest on the thinner strings to keep them quiet.",
        ],
        1,
      ],
      [
        "swap",
        "Swapped fingers",
        "Every string, with the fingers out of order. The order keeps changing.",
        J(0.5, [
          ["One, three, two, four", W(UP, [5, 7, 6, 8], [1, 3, 2, 4])],
          ["Four, two, three, one", W(DN, [8, 6, 7, 5], [4, 2, 3, 1])],
          ["One, four, two, three", W([6, 5, 4, 3], [5, 8, 6, 7], [1, 4, 2, 3])],
          ["Two, one, four, three", W([2, 1, 1, 2], [6, 5, 8, 7], [2, 1, 4, 3])],
          ["Three, two, four, one", W([3, 4, 5, 6], [7, 6, 8, 5], [3, 2, 4, 1])],
        ]),
        60,
        100,
        [
          "Say the finger numbers out loud. The next order is written under the tab before it arrives.",
          "Slow is fine here. This one is about control.",
        ],
      ],
      [
        "weak",
        "Weak pairs",
        "Trade two fingers, ring and pinky first. Then spread them over two strings, and bring in a third.",
        J(0.5, [
          ["Two at a time", [["3/7.3", "3/8.4"], ["3/6.2", "3/8.4"], ["3/5.1", "3/7.3"], ["3/5.1", "3/8.4"]].map((a) => X(a.join(" "), 4)).join(" ")],
          ["Over two strings", X("3/7.3 2/8.4", 4) + " " + X("3/6.2 2/8.4", 4)],
          ["Three fingers", X("3/6.2 3/7.3 3/8.4 3/7.3", 2) + " " + X("3/5.1 3/8.4 3/6.2 3/7.3", 2)],
        ]),
        60,
        100,
        [
          "Keep the lower finger planted while the higher one taps.",
          "Your forearm will warm up quickly. Shake it out between sets.",
        ],
      ],
      [
        "hop",
        "String hopping",
        "Back and forth between strings, then rolling over three, then big jumps.",
        J(0.5, [
          ["Neighbors, then a skip", [["4/7.3", "3/5.1"], ["3/7.3", "2/5.1"], ["2/8.4", "1/5.1"], ["4/7.3", "2/5.1"]].map((a) => X(a.join(" "), 4)).join(" ")],
          ["Roll over three", X("4/7.3 3/5.1 2/5.1 3/5.1", 2) + " " + X("3/7.3 2/5.1 1/5.1 2/5.1", 2)],
          ["Big jumps", X("5/7.3 3/5.1", 4) + " " + X("4/7.3 1/5.1", 4)],
        ]),
        60,
        100,
        [
          "Mute the string you skip with the side of a finger.",
          "Let the wrist do the jump; the fingers holding the pick stay still.",
        ],
      ],
      [
        "pedal",
        "Pedal riff",
        "An open A between every note, while your fingers walk on the D string, then leap up the neck and come home.",
        J(0.5, [
          ["The riff", [[7, 5, 4, 5], [7, 5, 4, 5], [4, 5, 7, 5], [4, 7, 5, 4]].map(ped).join(" ")],
          ["Up high", [[12, 10, 9, 10], [9, 10, 12, 10]].map(ped).join(" ")],
          ["Back home", ped([7, 5, 4, 5]) + " 5/0.0 4/7.4 5/0.0 4/5.2 5/0.0*4"],
        ]),
        60,
        120,
        [
          "Arch your fingers so the open A keeps ringing.",
          "The open notes should be steady and a little quieter than the melody.",
        ],
        1,
      ],
      [
        "pent",
        "Minor pentatonic",
        "The most-used shape in rock. Up and down, then zigzagging, then as a tune.",
        J(0.5, [
          ["Up and down", [...pent, ...rev(pent)].join(" ")],
          ["Two forward, one back", idx(pent, [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10, 9, 11, 10, 9, 8, 7])],
          ["Make it a tune", "1/5.1 2/8.4 2/5.1 3/7.3 3/5.1*2 3/7.3*2 2/5.1 3/7.3 3/5.1 4/7.3 4/7.3*4"],
        ]),
        60,
        110,
        [
          "Index covers fret 5, ring covers 7, pinky covers 8.",
          "Roll your fingertip between strings when two notes share a fret.",
        ],
      ],
      [
        "slur",
        "Hammer-ons and pull-offs",
        "Pick once and let the fingers do the rest. Then turn it around, and bring in the pinky.",
        J(1 / 3, [
          ["Hammer, then pull", [1, 2, 3, 4].map((s) => X(`${s}/5.1d ${s}/7.3h ${s}/5.1p`, 4)).join(" ")],
          ["Pull, then hammer", [3, 2].map((s) => X(`${s}/7.3d ${s}/5.1p ${s}/7.3h`, 4)).join(" ")],
          ["Three fingers", X("3/5.1d 3/6.2h 3/8.4h", 4) + " " + X("3/8.4d 3/6.2p 3/5.1p", 4)],
        ]),
        60,
        100,
        [
          "For the pull-off, flick the string slightly sideways as you let go.",
          "All three notes should be equally loud.",
        ],
      ],
      [
        "major",
        "A major scale",
        "Two octaves with all four fingers, then in little leaps that already sound like a melody.",
        J(0.5, [
          ["Up and down", [...maj, ...rev(maj).slice(1, -1)].join(" ") + " " + maj[0] + "*4"],
          ["Skip one, going up", [0, 1, 2, 3, 4, 5, 6, 7].map((i) => maj[i] + " " + maj[i + 2]).join(" ")],
          ["Skip one, coming down", [14, 13, 12, 11, 10, 9, 8].map((i) => maj[i] + " " + maj[i - 2]).join(" ") + " 4/7.4*2"],
        ]),
        60,
        110,
        ["Your index finger owns fret 4 for the whole scale."],
      ],
      [
        "thirds",
        "Thirds up the neck",
        "Two notes at a time, climbing a G major scale and coming back. Then split the pairs, twice as fast.",
        J(1, [
          ["Both at once", [...th, ...rev(th).slice(1, -1)].join(" ") + " " + th[0] + "*4"],
          ["One after the other", [...th, th[5], th[4], th[3], th[2], th[1]].join(" ").replace(/\+/g, " ") + " " + th[0] + "*8", 0.5],
        ]),
        60,
        130,
        [
          "There are only two shapes: both notes on one fret, or one fret apart.",
          "Look at the fret you’re moving to, not the one you’re on.",
        ],
        1,
      ],
      [
        "burst",
        "Bursts",
        "Four fast notes, then rest on one. The bursts get longer as you go.",
        J(0.25, [
          ["Four, then rest", [3, 2, 1, 4].map((s) => `${fwd([s])} ${T(s, 5, 1)}*4 ${bwd([s])} ${T(s, 8, 4)}*4`).join(" ")],
          ["Eight, then rest", `${fwd([3, 2])} 1/5.1*8 ${bwd([1, 2])} 3/8.4*8`],
          ["Sixteen in one go", fwd([4, 3, 2, 1]) + " " + bwd([1, 2, 3, 4])],
        ]),
        50,
        90,
        [
          "Think of the four notes as one motion.",
          "Relax completely on the long note. That’s the whole point.",
        ],
      ],
      [
        "spider16",
        "Spider at double speed",
        "Four notes per beat, and it won’t sit still: across strings, up the neck, then out of order.",
        J(0.25, [
          ["The spider", fwd(UP) + " " + bwd(DN)],
          ["Over two strings", `${zig(6, 5)} ${zig(5, 4)} ${zig(4, 3)} ${zig(3, 2)} ${zag(1, 2)} ${zag(2, 3)} ${zag(3, 4)} ${zag(4, 5)}`],
          ["Up the neck", [5, 6, 7, 8].map((f) => fwd([3], f)).join(" ") + " " + [8, 7, 6, 5].map((f) => bwd([3], f)).join(" ")],
          ["Fingers out of order", W([6, 5, 4, 3], [5, 7, 6, 8], [1, 3, 2, 4])],
        ]),
        45,
        85,
        [
          "Make every movement smaller. Speed comes from less travel.",
          "Drop 10 BPM the moment your shoulders creep up.",
        ],
      ],
      [
        "fours",
        "Pentatonic in fours",
        "Climb the pentatonic four notes at a time, tumble down it with pull-offs, then leap over strings.",
        J(0.25, [
          ["Up and down in fours", [...seq, ...seqd].join(" ")],
          ["Hammer and pull", "1/8.4 1/5.1p 2/8.4 2/5.1p 3/7.3 3/5.1p 4/7.3 4/5.1p 5/7.3 5/5.1p 6/8.4 6/5.1p 5/5.1 5/7.3h 4/5.1 4/7.3h 3/5.1 3/7.3h 2/5.1 2/8.4h 1/5.1 1/8.4h 1/5.1p 2/8.4 2/5.1p 3/7.3 3/5.1p 4/7.3*5"],
          ["Skip a string", ((a) => [...a, ...rev(a)].join(" "))([0, 1, 4, 5, 2, 3, 6, 7, 4, 5, 8, 9, 6, 7, 10, 11].map((i) => pent[i]))],
        ]),
        45,
        85,
        [
          "Accent the first note of each four.",
          "Learn it with no click first. The pattern is the hard part.",
        ],
      ],
      [
        "gallop",
        "The gallop",
        "One long, two short, on the low E string. Then it flips, and power chords crash in.",
        chunk(
          J(0.25, [
            ["Long, short, short", ["6/0.0", "6/3.1", "6/5.3", "6/3.1"].map(gal).join(" ")],
            ["Short, short, long", ["6/0.0", "6/3.1"].map((n) => X(`${n} ${n} ${n}*2`, 4)).join(" ")],
            ["Add chords", `${pw(5)}*4 ${X("6/0.0*2 6/0.0 6/0.0", 2)} ${pw(7)}*4 ${pw(3)}*4 ${X("6/0.0*2 6/0.0 6/0.0", 2)} 6/0.0*4`],
          ]),
        ),
        60,
        120,
        [
          "Down, down, up. Say it out loud before you speed up.",
          "PM under the tab means palm mute: rest the side of your picking hand on the strings by the bridge for a chunky sound.",
        ],
        1,
      ],
      [
        "diag",
        "Diagonal spider",
        "A new string on every single note, in a shape that keeps turning.",
        J(0.5, [
          ["Forwards, then back", [[4, 3, 2, 1], [5, 4, 3, 2], [6, 5, 4, 3], [5, 4, 3, 2]].map((s) => s.map((x, i) => T(x, 5 + i, i + 1)).join(" ") + " " + s.map((x, i) => T(x, 8 - i, 4 - i)).join(" ")).join(" ")],
          ["Turned around", [[1, 2, 3, 4], [2, 3, 4, 5]].map((s) => s.map((x, i) => T(x, 5 + i, i + 1)).join(" ") + " " + s.map((x, i) => T(x, 8 - i, 4 - i)).join(" ")).join(" ")],
          ["Scattered", X("4/5.1 2/7.3 3/6.2 1/8.4", 2) + " " + X("1/8.4 3/6.2 2/7.3 4/5.1", 2)],
        ]),
        50,
        110,
        ["Move finger and pick across together.", "Get each shape clean on its own before linking them."],
      ],
      [
        "three",
        "Three notes per string",
        "G major in triplets, picked, then slurred, then spinning on two strings.",
        J(1 / 3, [
          ["Pick everything", [...n3, ...rev(n3)].join(" ")],
          ["Pick once a string", n3.map((t, i) => t + (i % 3 ? "h" : "")).join(" ") + " " + rev(n3).map((t, i) => t + (i % 3 ? "p" : "")).join(" ")],
          ["Round and round", X("1/5.1 1/7.3 1/8.4 2/5.1 2/7.3 2/8.4", 2) + " " + X("1/8.4 1/7.3p 1/5.1p 2/8.4 2/7.3p 2/5.1p", 2)],
        ]),
        55,
        110,
        [
          "Three notes a string flips your picking each time you change. Trust the down-up.",
          "Stretch from the thumb: let it slide lower behind the neck.",
        ],
      ],
      [
        "sweep",
        "Three-string sweep",
        "One smooth push of the pick through Am, Dm, C and G. Then the chords change twice as fast.",
        J(1 / 3, [
          ["Two sweeps each", [sw(5), sw(10), sw(8, 1), sw(3, 1)].map((x) => X(x, 2)).join(" ")],
          ["One sweep each", [sw(5), sw(10), sw(8, 1), sw(3, 1)].join(" ")],
          ["Land it", `${sw(5)} ${sw(10)} 3/5.1d 2/5.1d 1/5.1d 1/8.4h*3 1/5.1p*6`],
        ]),
        45,
        100,
        [
          "Let the pick fall through the strings; don’t pick three separate times.",
          "Roll your index finger so only one string sounds at a time.",
        ],
      ],
      [
        "broken",
        "Arpeggio: broken chords",
        "Am, F, C, G. Hold each shape and pick it one string at a time, then pick the strings in a new order.",
        J(
          0.5,
          [br, ([a, b, c, d]) => [a, c, b, d, c, d, b, c].join(" ")].map((f, i) => [
            i ? "New order" : "Hold and pick",
            [
              ["4/7.3", "3/5.1", "2/5.1", "1/5.1"],
              ["4/7.3", "3/5.1", "2/6.2", "1/5.1"],
              ["4/5.1", "3/5.1", "2/5.1", "1/8.4"],
              ["4/5.3", "3/4.2", "2/3.1", "1/3.1"],
            ]
              .map(f)
              .join(" "),
          ]),
          1,
        ),
        60,
        130,
        ["Put the whole shape down before you pick the first string.", "Let the notes ring into each other."],
        1,
      ],
      [
        "arpmin",
        "Arpeggio: A minor, two octaves",
        "Just the notes of the chord across all six strings. Then zigzagging, then up the neck as Dm.",
        J(0.5, [
          ["Am, straight", updn(Am2)],
          ["Am, zigzag", leap(Am2)],
          ["Dm, straight", updn(shift(Am2, 5))],
          ["Dm, zigzag", leap(shift(Am2, 5))],
        ]),
        60,
        130,
        [
          "This time, lift each finger as you leave it so the notes don’t blur together.",
          "Where one finger plays two strings in a row, roll it across. Don’t lift and replace it.",
        ],
      ],
      [
        "arpmaj",
        "Arpeggio: A major, two octaves",
        "The brighter version, with a stretch at the top, moving through A, D and E.",
        J(0.5, [
          ["A, straight", updn(AM2)],
          ["A, zigzag", leap(AM2)],
          ["D, up the neck", updn(shift(AM2, 5))],
          ["E, zigzag", leap(shift(AM2, 7))],
        ]),
        60,
        120,
        [
          "Your hand sits one fret lower than in the minor shape.",
          "The last note is a reach from fret 5 to fret 9. If it hurts, slide up to it instead.",
        ],
      ],
      [
        "sevenths",
        "Arpeggio: seventh chords",
        "Up one chord and down the next, four notes per beat. A jazzy loop with a new pair every bar.",
        J(0.25, [
          ["Am7 up, Dm7 down", "6/5.1 6/8.4 5/7.3 4/5.1 4/7.3 3/5.1 2/5.1 2/8.4 1/8.4 1/5.1 2/6.2 3/7.3 3/5.1 4/7.3 5/8.4 5/5.1"],
          ["G7 up, Cmaj7 down", "6/3.2 5/2.1 5/5.4 4/3.1 4/5.3 3/4.2 2/3.1 2/6.4 1/7.4 1/3.1 2/5.3 3/5.3 3/4.2 4/5.3 4/2.1 5/3.2"],
          ["Am7 down, Dm7 up", "2/8.4 2/5.1 3/5.1 4/7.3 4/5.1 5/7.3 6/8.4 6/5.1 5/5.1 5/8.4 4/7.3 3/5.1 3/7.3 2/6.2 1/5.1 1/8.4"],
          ["G7, and land", "6/3.2 5/2.1 5/5.4 4/3.1 4/5.3 3/4.2 2/3.1 2/6.4 5/3.1+4/5.3+3/4.2+2/5.4*8"],
        ]),
        45,
        85,
        [
          "Am7 and Dm7 sit between frets 5 and 8. For G7 and Cmaj7 your hand drops two or three frets.",
          "Learn one bar at a time before you join them.",
        ],
      ],
      [
        "sweep5",
        "Arpeggio: five-string sweep",
        "Five strings down and back in one motion, through four chords that fall and then climb again.",
        J(1 / 3, [
          ["Falling: Am, G, F, Em", [sw5(12), sw5(10, 1), sw5(8, 1), sw5(7)].join(" ")],
          ["Climbing: F, G, Am", `${sw5(8, 1)} ${sw5(10, 1)} ${sw5(12)} 5/12.1d 5/15.4h 4/14.3d 3/14.3d 2/13.2d 1/12.1d 1/17.4h*6`],
        ]),
        40,
        90,
        [
          "Get the three-string sweep comfortable first.",
          "Only one string should sound at a time. If it sounds like a strummed chord, slow down and lift sooner.",
        ],
      ],
      [
        "tremolo",
        "Tremolo melody",
        "A simple tune with four fast picks on every note. The second half climbs up high.",
        J(0.25, [
          ["The tune", trm],
          ["Up high", ["1/8.1 1/10.3 1/12.4 1/10.3", "1/8.2 1/7.1 1/8.2 1/10.4", "1/8.4 1/7.3 1/5.1 1/8.4", "1/7.4 1/4.1 1/5.2 1/5.2"].join(" ").split(" ").map((n) => X(n, 4)).join(" ")],
        ]),
        45,
        100,
        [
          "Tiny pick strokes, loose wrist.",
          "If it tenses up, play the melody plain for a round, then add the tremolo back.",
        ],
        1,
      ],
      [
        "storm",
        "Storm study",
        "Everything at once: pull-offs, string changes, a falling run, an arpeggio and a big last chord.",
        J(0.25, [
          [
            "Am, G",
            X("1/8.4 1/5.1p 2/5.1 1/5.1 1/7.3 1/5.1p 2/5.1 1/5.1", 2) +
              " " +
              X("1/7.4 1/3.1p 2/3.1 1/3.1 1/5.3 1/3.1p 2/3.1 1/3.1", 2),
          ],
          [
            "F, E",
            X("1/5.4 1/1.1p 2/1.1 1/1.1 1/3.3 1/1.1p 2/1.1 1/1.1", 2) +
              " " +
              X("1/4.4 1/0.0p 2/0.0 1/0.0 1/2.2 1/0.0p 2/0.0 1/0.0", 2),
          ],
          [
            "Fall, then climb",
            "1/8.4 1/7.3p 1/5.1p 2/8.4 2/6.2p 2/5.1p 3/7.4 3/5.2p 3/4.1p 4/7.4 4/5.2p 5/8.4 5/7.3p 5/5.1p 6/8.4 6/7.3p " +
              "6/5.1*4 5/7.3 4/7.3 3/5.1 2/5.1 1/5.1 1/8.4h 1/5.1p 2/5.1 3/5.1 4/7.3 5/7.3 6/5.1",
          ],
          [
            "E7, and home",
            "4/6.3 3/4.1 3/7.4 2/5.2 1/4.1 1/7.4h 1/4.1p 2/5.2 3/7.4 3/4.1 4/6.3 3/4.1 3/7.4 2/5.2 1/4.1 1/7.4h " +
              "1/5.1*4 4/7.3+3/5.1+2/5.1+1/5.1*12",
          ],
        ]),
        45,
        90,
        [
          "Learn it two bars at a time. Open Options and loop just those bars.",
          "Lean on the first note of every beat in the first half. Those notes are the melody.",
          "Try it on Distorted once it’s clean.",
        ],
        1,
      ],
    ],
    bass: () => [
      [
        "b-open",
        "Open strings",
        "Four plucks on each string, then two, then you start skipping strings. No fretting hand at all.",
        J(1, [
          ["Four each", [4, 3, 2, 1].map((s) => X(T(s, 0, 0), 4)).join(" ")],
          ["Two each", [1, 2, 3, 4].map((s) => X(T(s, 0, 0), 2)).join(" ")],
          ["Skip a string", [4, 2, 3, 1, 1, 3, 2, 4].map((s) => T(s, 0, 0)).join(" ")],
        ]),
        60,
        110,
        [
          "Swap index and middle finger on every note. That habit is half of bass playing.",
          "Let the finger come to rest on the next string down.",
        ],
      ],
      [
        "b-walk",
        "One finger per fret",
        "Frets 5 to 8, one finger each. The order changes every two bars.",
        J(1, [
          ["Up and back", fwd([2]) + " " + bwd([2])],
          ["Rock between two", "2/5.1 2/6.2 2/5.1 2/6.2 2/7.3 2/8.4 2/7.3 2/8.4"],
          ["Skip one", "2/5.1 2/7.3 2/6.2 2/8.4 2/8.4 2/6.2 2/7.3 2/5.1"],
          ["Next string", fwd([3]) + " " + bwd([3])],
        ]),
        60,
        110,
        [
          "Press right behind the fret. On bass, a sloppy finger buzzes straight away.",
          "Leave each finger down as you add the next one.",
        ],
      ],
      [
        "b-four",
        "Four fingers, four strings",
        "The same four frets on every string, up and back. Then your fingers zigzag over two strings at once.",
        J(1, [
          ["Up", fwd([4, 3, 2, 1])],
          ["Back down", bwd([1, 2, 3, 4])],
          ["Two strings at once", `${zig(4, 3)} ${zig(3, 2)} ${zig(2, 1)} ${zag(1, 2)}`],
        ]),
        60,
        110,
        [
          "Keep your thumb behind the neck, roughly opposite your middle finger.",
          "If the stretch hurts, move up to frets 7 to 10 first.",
        ],
      ],
      [
        "b-roots",
        "Holding down the roots",
        "A, D, E, A, like the verse of a rock song. The second time round you walk into each new chord.",
        J(0.5, [
          ["Hold it down", ["4/5.1", "3/5.1", "3/7.3", "4/5.1"].map((n) => X(n, 8)).join(" ")],
          ["Walk to the next one", `${X("4/5.1", 6)} 4/8.4 3/4.1 ${X("3/5.1", 7)} 3/6.2 ${X("3/7.3", 5)} 3/5.1 4/8.4 4/7.3 ${X("4/5.1", 4)} 4/5.1*4`],
        ]),
        70,
        140,
        [
          "Every note should be the same length and the same volume.",
          "Turn the drums on and sit right on top of the kick.",
        ],
        1,
      ],
      [
        "b-alt",
        "Alternating fingers",
        "Eighth notes on open strings. Eight on each at first, then you change strings on every note.",
        J(0.5, [
          ["Eight each", [4, 3, 2, 1].map((s) => X(T(s, 0, 0), 8)).join(" ")],
          ["Four each", [1, 2, 3, 4].map((s) => X(T(s, 0, 0), 4)).join(" ")],
          ["Two strings", X("4/0.0 3/0.0", 4) + " " + X("2/0.0 1/0.0", 4)],
        ]),
        60,
        120,
        [
          "Don’t use the same finger twice in a row, even when you change string.",
          "Rest your thumb on a pickup or the lowest string.",
        ],
      ],
      [
        "b-spider",
        "The spider",
        "Up all four strings and back down. Then it crosses strings, and walks off up the neck.",
        J(0.5, [
          ["Up", fwd([4, 3, 2, 1])],
          ["Back down", bwd([1, 2, 3, 4])],
          ["Over two strings", `${zig(4, 3)} ${zig(3, 2)} ${zig(2, 1)} ${zag(1, 2)}`],
          ["Walk up one string", [5, 6, 7, 8].map((f) => fwd([3], f)).join(" ")],
        ]),
        60,
        110,
        ["String changes are where it falls apart. Look one string ahead."],
      ],
      [
        "b-oct",
        "Octaves",
        "Low, high, low, high on G, A, C and D. Then the same notes with a new bounce.",
        J(0.5, [
          ["Low, high", [3, 5, 8, 10].map((f) => X(`4/${f}.1 2/${f + 2}.4`, 4)).join(" ")],
          ["Low, low, high, low", [3, 5, 8, 10].map((f) => X(`4/${f}.1 4/${f}.1 2/${f + 2}.4 4/${f}.1`, 2)).join(" ")],
        ]),
        60,
        120,
        [
          "Two strings up, two frets up. The shape is the same everywhere.",
          "Rest your index finger lightly across the string in between to keep it quiet.",
        ],
        1,
      ],
      [
        "b-swap",
        "Swapped fingers",
        "Every string, with the fingers out of order. The order keeps changing.",
        J(0.5, [
          ["One, three, two, four", W([4, 3, 2, 1], [5, 7, 6, 8], [1, 3, 2, 4])],
          ["Four, two, three, one", W([1, 2, 3, 4], [8, 6, 7, 5], [4, 2, 3, 1])],
          ["One, four, two, three", W([4, 3, 2, 1], [5, 8, 6, 7], [1, 4, 2, 3])],
          ["Three, two, four, one", W([1, 2, 3, 4], [7, 6, 8, 5], [3, 2, 4, 1])],
        ]),
        60,
        100,
        ["Say the finger numbers out loud. The next order is written under the tab before it arrives."],
      ],
      [
        "b-fifth",
        "Root, fifth, octave",
        "The three notes behind a thousand bass lines. A, C, D, A, steady and then with a groove.",
        J(
          0.5,
          [(a) => X(a.join(" "), 2), ([a, b, c]) => `${a}*2 ${a} ${c} ${b}*2 ${c} ${b}`].map((f, i) => [
            i ? "New rhythm" : "Up and back",
            [
              ["4/5.1", "3/7.3", "2/7.4", "3/7.3"],
              ["4/8.1", "3/10.3", "2/10.4", "3/10.3"],
              ["3/5.1", "2/7.3", "1/7.4", "2/7.3"],
              ["4/5.1", "3/7.3", "2/7.4", "3/7.3"],
            ]
              .map(f)
              .join(" "),
          ]),
        ),
        60,
        130,
        [
          "Keep the shape and move your whole hand.",
          "It works over major and minor chords, so it’s safe anywhere.",
        ],
        1,
      ],
      [
        "b-pent",
        "Minor pentatonic",
        "The most-used shape in rock and blues, four ways. The last one is a groove.",
        ((a) =>
          J(0.5, [
            ["Up and down", updn(a)],
            ["Two forward, one back", idx(a, [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 4, 5, 3])],
            ["In fours", idx(a, [0, 1, 2, 3, 1, 2, 3, 4, 4, 3, 2, 1, 3, 2, 1, 0])],
            ["Make it a groove", "4/5.1*2 4/5.1 4/8.4 3/5.1 3/7.3*2 3/5.1 4/8.4 4/5.1 3/7.3 3/5.1 4/5.1*4"],
          ]))(["4/5.1", "4/8.4", "3/5.1", "3/7.3", "2/5.1", "2/7.3", "1/5.1", "1/7.3"]),
        60,
        120,
        ["Index covers fret 5, ring covers 7, pinky covers 8."],
      ],
      [
        "b-major",
        "A major scale",
        "One octave, using all four fingers, in four different patterns.",
        ((a) =>
          J(0.5, [
            ["Up and down", updn(a)],
            ["Skip one", idx(a, [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 4, 5, 3])],
            ["Up in fours", idx(a, [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 5, 6])],
            ["Down in fours", idx(a, [7, 6, 5, 4, 6, 5, 4, 3, 5, 4, 3, 2, 1]) + " 4/5.2*3"],
          ]))(["4/5.2", "4/7.4", "3/4.1", "3/5.2", "3/7.4", "2/4.1", "2/6.3", "2/7.4"]),
        60,
        110,
        ["Your index finger owns fret 4 for the whole scale."],
      ],
      [
        "b-slur",
        "Hammer-ons and pull-offs",
        "Pluck once and let the fingers do the rest. Then turn it around, and bring in the pinky.",
        J(1 / 3, [
          ["Hammer, then pull", [4, 3, 2, 1].map((s) => X(`${s}/5.1d ${s}/7.3h ${s}/5.1p`, 4)).join(" ")],
          ["Pull, then hammer", [2, 3].map((s) => X(`${s}/7.3d ${s}/5.1p ${s}/7.3h`, 4)).join(" ")],
          ["Three fingers", X("2/5.1d 2/6.2h 2/8.4h", 4) + " " + X("2/8.4d 2/6.2p 2/5.1p", 4)],
        ]),
        60,
        100,
        ["Bass strings are heavy. Hammer from the knuckle.", "All three notes should be equally loud."],
      ],
      [
        "b-burst",
        "Bursts",
        "Four fast notes, then rest on one. The bursts get longer as you go.",
        J(0.25, [
          ["Four, then rest", [2, 3, 1, 4].map((s) => `${fwd([s])} ${T(s, 5, 1)}*4 ${bwd([s])} ${T(s, 8, 4)}*4`).join(" ")],
          ["Eight, then rest", `${fwd([3, 2])} 1/5.1*8 ${bwd([1, 2])} 3/8.4*8`],
          ["Sixteen in one go", fwd([4, 3, 2, 1]) + " " + bwd([1, 2, 3, 4])],
        ]),
        45,
        85,
        ["Relax completely on the long note. That’s the whole point."],
      ],
      [
        "b-gallop",
        "The gallop",
        "One long, two short, on the lowest E. Then it flips, and the high octave joins in.",
        J(0.25, [
          ["Long, short, short", ["4/0.0", "4/3.1", "4/5.3", "4/3.1"].map(gal).join(" ")],
          ["Short, short, long", ["4/0.0", "4/3.1"].map((n) => X(`${n} ${n} ${n}*2`, 4)).join(" ")],
          ["Add the octave", `${X("4/0.0*2 4/0.0 4/0.0 2/2.1*4", 2)} 4/3.1*2 4/3.1 4/3.1 4/5.3*2 4/5.3 4/5.3 4/0.0*8`],
        ]),
        60,
        120,
        [
          "Try index, middle, index, then start the next one on middle.",
          "Play lightly. Speed comes from less force.",
        ],
        1,
      ],
      [
        "b-spider16",
        "Spider at double speed",
        "Four notes per beat, and it won’t sit still: across strings, up the neck, then out of order.",
        J(0.25, [
          ["The spider", fwd([4, 3, 2, 1]) + " " + bwd([1, 2, 3, 4])],
          ["Over two strings", `${zig(4, 3)} ${zig(3, 2)} ${zig(2, 1)} ${zag(1, 2)} ${zag(1, 2)} ${zag(2, 3)} ${zag(3, 4)} ${zig(4, 3)}`],
          ["Up the neck", [5, 6, 7, 8].map((f) => fwd([3], f)).join(" ") + " " + [8, 7, 6, 5].map((f) => bwd([3], f)).join(" ")],
          ["Fingers out of order", W([4, 3, 2, 1], [5, 7, 6, 8], [1, 3, 2, 4]) + " " + W([1, 2, 3, 4], [8, 6, 7, 5], [4, 2, 3, 1])],
        ]),
        40,
        80,
        ["Make every movement smaller.", "Drop 10 BPM the moment your forearm gets tight."],
      ],
      [
        "b-arp",
        "Arpeggio: Am, F, C, G",
        "The notes inside each chord, one bar each. Then the same notes in a new order.",
        J(
          0.5,
          [br, ([a, b, c, d]) => [a, c, b, d, c, d, b, c].join(" ")].map((f, i) => [
            i ? "New order" : "Up and back",
            [
              ["4/5.1", "4/8.4", "3/7.3", "2/7.4"],
              ["3/8.2", "2/7.1", "2/10.4", "1/10.4"],
              ["4/8.2", "3/7.1", "3/10.4", "2/10.4"],
              ["4/3.2", "3/2.1", "3/5.4", "2/5.4"],
            ]
              .map(f)
              .join(" "),
          ]),
        ),
        60,
        120,
        [
          "Say the chord name as you land on each root.",
          "These are the notes to reach for when you write your own lines.",
        ],
        1,
      ],
      [
        "b-walkln",
        "Walking blues line",
        "Quarter notes over A7, D7 and E7, always stepping towards the next chord.",
        J(1, [
          ["A7, then D7", "4/5.2 3/4.1 3/7.4 2/4.1 2/5.2 2/4.1 3/7.4 3/6.3 3/5.2 2/4.1 2/7.4 1/4.1 1/5.2 1/4.1 2/7.4 2/6.3"],
          ["D7 again", "3/5.2 2/4.1 2/7.4 1/4.1 1/7.4 1/5.2 2/7.4 2/4.1"],
          ["E7, and home", "3/7.3 2/6.2 1/4.1 1/7.4 2/7.4 2/5.2 3/7.4 4/6.3"],
        ]),
        70,
        160,
        ["Lean into beats 2 and 4.", "The last note of each bar leads into the next one."],
        1,
      ],
      [
        "b-fours",
        "Pentatonic in fours",
        "Climb the pentatonic four notes at a time, tumble down it with pull-offs, then leap over strings.",
        ((a) =>
          J(0.25, [
            [
              "Up and down in fours",
              [0, 1, 2, 3, 4]
                .flatMap((i) => a.slice(i, i + 4))
                .concat([4, 3, 2].flatMap((i) => rev(a.slice(i, i + 4))))
                .join(" "),
            ],
            [
              "Hammer and pull",
              "1/7.3 1/5.1p 2/7.3 2/5.1p 3/7.3 3/5.1p 4/8.4 4/5.1p 3/5.1 3/7.3h 2/5.1 2/7.3h 1/5.1 1/7.3h 1/5.1p 2/7.3",
            ],
            ["Skip a string", idx(a, [0, 1, 4, 5, 2, 3, 6, 7, 5, 4, 7, 6, 3, 2, 1, 0])],
          ]))(["4/5.1", "4/8.4", "3/5.1", "3/7.3", "2/5.1", "2/7.3", "1/5.1", "1/7.3"]),
        40,
        80,
        [
          "Accent the first note of each four.",
          "Learn it with no click first. The pattern is the hard part.",
        ],
      ],
      [
        "b-pocket",
        "Pocket study",
        "A whole tune’s worth of bass: a groove, a change of chord, two octave bars and a run to finish.",
        J(0.25, [
          [
            "The groove",
            "4/5.1*3 4/5.1 2/7.4*2 2/5.1 3/7.3 4/5.1*2 4/8.4 4/5.1 3/5.1 3/7.3 3/5.1 4/8.4 " +
              "4/5.1*3 4/5.1 2/7.4*2 2/5.1 3/7.3 2/5.1 2/7.3h 2/5.1p 3/7.3 3/5.1*2 4/8.4*2",
          ],
          [
            "Up a string",
            "3/5.1*3 3/5.1 1/7.4*2 1/5.1 2/7.3 3/5.1*2 3/8.4 3/5.1 2/5.1 2/7.3 2/5.1 3/8.4 " +
              "3/7.3*2 3/7.3 3/7.3 2/5.1*2 2/7.3*2 1/5.1 1/7.3h 1/5.1p 2/7.3 2/5.1 3/7.3 3/5.1 4/8.4",
          ],
          ["Octaves", [8, 3].map((f) => X(`4/${f}.1*2 4/${f}.1 4/${f}.1 2/${f + 2}.4*2 3/${f + 2}.3 2/${f + 2}.4`, 2)).join(" ")],
          [
            "Run home",
            "4/5.1 4/8.4 3/5.1 3/7.3 2/5.1 2/7.3 1/5.1 1/7.3 1/7.3 1/5.1p 2/7.3 2/5.1p 3/7.3 3/5.1p 4/8.4 4/5.1p " +
              "4/5.1*4 2/7.4*2 2/7.4*2 4/5.1*8",
          ],
        ]),
        45,
        85,
        [
          "Keep the short notes short. The gaps are what makes it bounce.",
          "Learn it two bars at a time. Open Options and loop just those bars.",
        ],
        1,
      ],
    ],
  };
  // ---- instrument and tuning. Strings are listed lowest first, as MIDI notes
  const TUN = {
    guitar: {
      std: ["Standard", [40, 45, 50, 55, 59, 64]],
      eb: ["Half step down", [39, 44, 49, 54, 58, 63]],
      ds: ["Whole step down", [38, 43, 48, 53, 57, 62]],
      dd: ["Drop D", [38, 45, 50, 55, 59, 64]],
      dc: ["Drop C", [36, 43, 48, 53, 57, 62]],
      dad: ["DADGAD", [38, 45, 50, 55, 57, 62]],
      og: ["Open G", [38, 43, 50, 55, 59, 62]],
    },
    bass: {
      std: ["Standard", [28, 33, 38, 43]],
      eb: ["Half step down", [27, 32, 37, 42]],
      ds: ["Whole step down", [26, 31, 36, 41]],
      dd: ["Drop D", [26, 33, 38, 43]],
      five: ["5-string", [23, 28, 33, 38, 43]],
    },
  };
  const STD = { 6: TUN.guitar.std[1], 4: TUN.bass.std[1], 5: TUN.bass.five[1] },
    NN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"],
    pc = (m) => ((m % 12) + 12) % 12,
    isB = () => S.o.inst === "bass",
    tk = () => (isB() ? "tb" : "tg"),
    tun = () => TUN[S.o.inst][S.o[tk()]] || TUN[S.o.inst].std,
    uni = (t) => t.every((x, i) => x - STD[t.length][i] === t[0] - STD[t.length][0]);
  const names = () => {
    const a = OP.map((m) => NN[pc(m)]);
    if (a.length === 6 && a[5] === a[0]) a[5] = a[5].toLowerCase();
    return a;
  };
  const tuneFor = (d) => {
    const t = tun()[1];
    NS = t.length;
    OP = d.ton && !uni(t) ? STD[NS] : t;
  };
  // ---- scales: [semitones above the root, letter steps above the root]
  const SC = {
    major: [
      "Major",
      [
        [0, 0],
        [2, 1],
        [4, 2],
        [5, 3],
        [7, 4],
        [9, 5],
        [11, 6],
      ],
      "maj",
      "The bright, familiar do-re-mi sound behind most pop and country.",
    ],
    minor: [
      "Natural minor",
      [
        [0, 0],
        [2, 1],
        [3, 2],
        [5, 3],
        [7, 4],
        [8, 5],
        [10, 6],
      ],
      "min",
      "Darker than major. The home of most rock and metal.",
    ],
    harm: [
      "Harmonic minor",
      [
        [0, 0],
        [2, 1],
        [3, 2],
        [5, 3],
        [7, 4],
        [8, 5],
        [11, 6],
      ],
      "harm",
      "Natural minor with the last note raised. That one wide gap gives it its dramatic sound.",
    ],
    majp: [
      "Major pentatonic",
      [
        [0, 0],
        [2, 1],
        [4, 2],
        [7, 4],
        [9, 5],
      ],
      "maj",
      "Major with the two trickiest notes removed, so nearly everything you play sounds sweet.",
    ],
    minp: [
      "Minor pentatonic",
      [
        [0, 0],
        [3, 2],
        [5, 3],
        [7, 4],
        [10, 6],
      ],
      "min",
      "The first scale most rock players learn, and the one they use the most.",
    ],
    blues: [
      "Blues",
      [
        [0, 0],
        [3, 2],
        [5, 3],
        [6, "b"],
        [7, 4],
        [10, 6],
      ],
      "blues",
      "Minor pentatonic plus one tense note in the middle. Pass through that note, don’t stop on it.",
    ],
    dor: ["Dorian", [[0, 0], [2, 1], [3, 2], [5, 3], [7, 4], [9, 5], [10, 6]], "dor", "Minor with one bright note. The cool, late-night sound of a lot of jazz and funk."],
    mix: ["Mixolydian", [[0, 0], [2, 1], [4, 2], [5, 3], [7, 4], [9, 5], [10, 6]], "dom", "Major with a bluesy top. It fits any seventh chord that sits still."],
    lyd: ["Lydian", [[0, 0], [2, 1], [4, 2], [6, 3], [7, 4], [9, 5], [11, 6]], "lyd", "Major, but floating. One raised note makes it sound like the opening of a film."],
    mel: ["Melodic minor", [[0, 0], [2, 1], [3, 2], [5, 3], [7, 4], [9, 5], [11, 6]], "mel", "Dark at the bottom, bright at the top. Jazz players build half their tricks from it."],
    alt: ["Altered", [[0, 0], [1, 1], [3, 2], [4, 2], [6, 4], [8, 5], [10, 6]], "alt", "Every note that shouldn’t fit a seventh chord. Use it just before the chord changes, then resolve."],
    beb: ["Bebop", [[0, 0], [2, 1], [4, 2], [5, 3], [7, 4], [9, 5], [10, 6], [11, 6]], "dom", "A seventh-chord scale with one extra note, so the strong notes land on the beat when you run it in eighths."],
  };
  const KN = {
      maj: ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"],
      min: ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"],
      harm: ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"],
    },
    key = (sc, k) => (KN[/^(dom|lyd)$/.test(SC[sc][2]) ? "maj" : SC[sc][2]] || KN.min)[k];
  const LT = "CDEFGAB",
    LP = [0, 2, 4, 5, 7, 9, 11],
    spell = (root, semi, deg) => {
      const rl = LT.indexOf(root[0]),
        rp = LP[rl] + (root[1] === "♯" ? 1 : root[1] === "♭" ? -1 : 0),
        one = (g) => {
          const l = (rl + g) % 7,
            a = pc(rp + semi - LP[l] + 6) - 6;
          return [LT[l] + (a > 0 ? "♯".repeat(a) : "♭".repeat(-a)), Math.abs(a)];
        };
      if (deg === "b") {
        const x = one(4),
          y = one(3);
        return (y[1] < x[1] ? y : x)[0];
      }
      return one(deg)[0];
    };
  // walk up the scale from one fret on the lowest string, keeping the hand in place and changing string as soon as the next one can reach
  const walk = (f0, lo, set) => {
    const n = [];
    let s = 0,
      p = OP[0] + f0,
      cost = 0;
    for (let guard = 0; guard < 80; guard++) {
      n.push([s, p - OP[s]]);
      let q = p + 1;
      while (!set.has(pc(q))) q++;
      const fc = q - OP[s],
        fn = s < NS - 1 ? q - OP[s + 1] : -99;
      if (fn >= lo && fn <= lo + 4) s++;
      else if (fc <= lo + 4) cost += fc === lo + 4 && lo > 0 ? 1 : 0;
      else if (fn >= 0 && fn === lo - 1) {
        s++;
        cost += 1.5;
      } else if (s === NS - 1) break;
      else if (fn > lo + 4) {
        s++;
        cost += 6;
      } else cost += 4;
      p = q;
    }
    return { n, cost, lo };
  };
  const fingers = (n, lo) => {
    const by = {};
    n.forEach(([s, f], i) => (by[s] = by[s] || []).push([f, i]));
    const o = [];
    for (const s in by) {
      const L = by[s],
        b = Math.min(lo, ...L.map((x) => x[0]).filter((x) => x > 0)),
        mx = Math.max(...L.map((x) => x[0])) - b;
      let last = 0;
      L.forEach(([f, i], k) => {
        let g;
        if (f === 0) g = 0;
        else if (lo === 0) {
          const t = L[L.length - 1][0];
          g = t <= 4 ? f : Math.min(4 - (L.length - 1 - k), Math.max(last + 1, f - Math.max(1, t - 3) + 1));
        } else if (mx <= 3) g = f - b + 1;
        else g = k === L.length - 1 ? 4 : Math.min(3, Math.max(last + 1, [1, 1, 2, 3, 3][f - b] || 3));
        last = Math.max(last, g);
        o[i] = Math.max(f ? 1 : 0, Math.min(4, g));
      });
    }
    return o;
  };
  const places = (sc, k) => {
    const T = SC[sc][1],
      set = new Set(T.map((x) => pc(k + x[0]))),
      skip = sc === "blues" ? pc(k + 6) : -1,
      out = [];
    for (let f = 0; f < 12; f++) {
      const p = pc(OP[0] + f);
      if (!set.has(p) || p === skip) continue;
      const w = [f, f - 1]
          .filter((l) => l >= 0)
          .map((l) => walk(f, l, set))
          .sort((a, b) => a.cost - b.cost)[0],
        fr = w.n.map((x) => x[1]);
      out.push({ off: pc(p - k), n: w.n, g: fingers(w.n, w.lo), a: Math.min(...fr), b: Math.max(...fr) });
    }
    return out;
  };
  const PAT = {
      ud: "Up and down",
      three: "Groups of three",
      four: "Groups of four",
      third: "In thirds",
      mix: "Change it up",
      jam: "Improvise, no drill",
    },
    NPB = { 1: "1 note a beat", 2: "2 notes a beat", 3: "3 notes a beat", 4: "4 notes a beat" };
  const scaleDrill = () => {
    const c = S.sc,
      [nm, T, , why] = SC[c.s],
      root = key(c.s, c.k);
    tuneFor({});
    const pl = places(c.s, c.k),
      P0 = pl.find((p) => p.off === c.p) || pl.find((p) => p.off === 0) || pl[0],
      N = P0.n.length,
      isR = (i) => pc(OP[P0.n[i][0]] + P0.n[i][1]) === c.k,
      r0 = [...Array(N).keys()].find(isR) || 0,
      R = (a) => [...Array(a).keys()];
    const UD = [...R(N).slice(r0), ...R(N - 1).reverse(), ...R(r0 + 1).slice(1)];
    let I;
    if (c.pat === "three")
      I = [
        ...R(N - 2).flatMap((i) => [i, i + 1, i + 2]),
        ...R(N - 2).flatMap((i) => [N - 1 - i, N - 2 - i, N - 3 - i]),
      ];
    else if (c.pat === "four")
      I = [
        ...R(N - 3).flatMap((i) => [i, i + 1, i + 2, i + 3]),
        ...R(N - 3).flatMap((i) => [N - 1 - i, N - 2 - i, N - 3 - i, N - 4 - i]),
      ];
    else if (c.pat === "third")
      I = [...R(N - 2).flatMap((i) => [i, i + 2]), ...R(N - 2).flatMap((i) => [N - 1 - i, N - 3 - i])];
    else I = UD;
    if (c.pat !== "ud" && c.pat !== "mix" && I[I.length - 1] !== r0) I.push(r0);
    const d = 1 / c.n,
      jam = c.pat === "jam",
      len = jam ? prog().c.length * 4 : Math.ceil((I.length * d - 1e-6) / 4) * 4,
      nt = (i) => [P0.n[i][0], P0.n[i][1], P0.g[i]],
      ev = jam
        ? []
        : I.map((x, k) => ({
            b: k * d,
            d: k === I.length - 1 ? len - k * d : d,
            n: [nt(x)],
            st: k % 2 ? "U" : "D",
          }));
    let mix = {};
    if (c.pat === "mix") {
      const lab = [];
      let b = 0;
      ev.length = 0;
      for (const [t, J_] of [
        ["Up and down", UD],
        ["Skip one, going up", R(N - 2).flatMap((i) => [i, i + 2])],
        ["Fours, coming down", R(N - 3).flatMap((i) => [N - 1 - i, N - 2 - i, N - 3 - i, N - 4 - i])],
      ]) {
        const L_ = J_.at(-1) === r0 || t[0] === "S" ? J_ : [...J_, r0],
          z = Math.ceil((L_.length * d - 1e-6) / 4) * 4;
        lab.push([b, t]);
        L_.forEach((x, k) =>
          ev.push({ b: b + k * d, d: k === L_.length - 1 ? z - k * d : d, n: [nt(x)], st: k % 2 ? "U" : "D" }),
        );
        b += z;
      }
      mix = { lab, len: b };
    }
    return {
      id: jam ? "jam" : `sc-${isB() ? "b-" : ""}${c.s}-${c.pat}-${c.n}`,
      name: `${root} ${nm.toLowerCase()}`,
      sub: `Scale trainer, frets ${P0.a} to ${P0.b}`,
      desc: "Notes: " + T.map(([a, g]) => spell(root, a, g)).join(", ") + ".",
      ev,
      len,
      min: jam ? 0.5 : d,
      start: jam ? 90 : 60,
      goal: { 1: 160, 2: 130, 3: 110, 4: 90 }[c.n],
      tips: [
        why,
        jam
          ? "Start with three or four notes and leave gaps. Land on a ringed note when the chords come home."
          : "The ringed notes on the neck are the root. Listen for the scale coming home to them.",
        "The same shape works in every key. Change the key and only the frets move.",
      ],
      map: P0.n.map((_, i) => nt(i)),
      root: c.k,
      scale: true,
      jam,
      sync: jam,
      prog: { cb: 4, c: prog().c },
      ...mix,
      pl,
      P0,
    };
  };
  // ---- backing: chords as [semitones, letter steps, quality], one per bar
  const PR = {
    maj: {
      pop: [
        "Pop",
        [
          [0, 0, ""],
          [7, 4, ""],
          [9, 5, "m"],
          [5, 3, ""],
        ],
      ],
      three: [
        "Three chords",
        [
          [0, 0, ""],
          [5, 3, ""],
          [7, 4, ""],
          [5, 3, ""],
        ],
      ],
      jtfo: ["Jazz two, five, one", [[2, 1, "m7"], [7, 4, "7"], [0, 0, "maj7"], [0, 0, "maj7"]]],
      fifties: [
        "Fifties ballad",
        [
          [0, 0, ""],
          [9, 5, "m"],
          [5, 3, ""],
          [7, 4, ""],
        ],
      ],
    },
    min: {
      rock: [
        "Minor rock",
        [
          [0, 0, "m"],
          [8, 5, ""],
          [3, 2, ""],
          [10, 6, ""],
        ],
      ],
      drive: [
        "Two-chord vamp",
        [
          [0, 0, "m"],
          [0, 0, "m"],
          [10, 6, ""],
          [10, 6, ""],
        ],
      ],
      sad: [
        "Slow minor",
        [
          [0, 0, "m"],
          [5, 3, "m"],
          [0, 0, "m"],
          [7, 4, "m"],
        ],
      ],
    },
    harm: {
      tang: [
        "Minor with a big five",
        [
          [0, 0, "m"],
          [5, 3, "m"],
          [7, 4, "7"],
          [0, 0, "m"],
        ],
      ],
      jmin: ["Jazz two, five, one", [[2, 1, "m7♭5"], [7, 4, "7♭9"], [0, 0, "m6"], [0, 0, "m6"]]],
      film: [
        "Cinematic",
        [
          [0, 0, "m"],
          [8, 5, ""],
          [5, 3, "m"],
          [7, 4, "7"],
        ],
      ],
    },
    blues: {
      twelve: [
        "12-bar blues",
        [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7].map((x) => [x, { 0: 0, 5: 3, 7: 4 }[x], "7"]),
      ],
      jblu: ["Jazz blues", [[0, 0, "7"], [5, 3, "7"], [0, 0, "7"], [0, 0, "7"], [5, 3, "7"], [6, 3, "dim7"], [0, 0, "7"], [9, 5, "7"], [2, 1, "m7"], [7, 4, "7"], [0, 0, "7"], [7, 4, "7"]]],
      minor: [
        "Minor blues",
        [
          [0, 0, "m"],
          [0, 0, "m"],
          [0, 0, "m"],
          [0, 0, "m"],
          [5, 3, "m"],
          [5, 3, "m"],
          [0, 0, "m"],
          [0, 0, "m"],
          [8, 5, "7"],
          [7, 4, "7"],
          [0, 0, "m"],
          [7, 4, "7"],
        ],
      ],
    },
    dor: {
      jdor: ["Dorian vamp", [[0, 0, "m7"], [0, 0, "m7"], [5, 3, "7"], [5, 3, "7"]]],
      jdor2: ["One chord, all night", [[0, 0, "m7"], [0, 0, "m7"], [0, 0, "m7"], [0, 0, "m7"]]],
    },
    dom: {
      jdom: ["One seventh chord", [[0, 0, "7"], [0, 0, "7"], [0, 0, "7"], [0, 0, "7"]]],
      jres: ["Pull it home", [[0, 0, "7"], [0, 0, "7"], [5, 3, "maj7"], [5, 3, "maj7"]]],
    },
    lyd: {
      jlyd: ["Floating", [[0, 0, "maj7"], [0, 0, "maj7"], [2, 1, "7"], [2, 1, "7"]]],
    },
    mel: {
      jmel: ["Minor six", [[0, 0, "m6"], [0, 0, "m6"], [7, 4, "7"], [0, 0, "m6"]]],
    },
    alt: {
      jalt: ["Tension, then release", [[0, 0, "7♯5"], [0, 0, "7♯5"], [5, 3, "m7"], [5, 3, "m7"]]],
    },
  };
  const STY = { rock: "Rock", shuf: "Blues shuffle", ball: "Slow ballad", funk: "Funk", swing: "Swing", bossa: "Bossa nova" },
    DST = { maj: "rock", min: "rock", harm: "ball", blues: "shuf", dor: "swing", dom: "swing", lyd: "bossa", mel: "swing", alt: "swing" };
  const prSet = () => {
    const f = SC[S.sc.s][2];
    return S.sc.s === "minp"
      ? { ...PR.min, twelve: PR.blues.twelve }
      : S.sc.s === "blues"
        ? { ...PR.blues, rock: PR.min.rock }
        : PR[f];
  };
  const prog = () => {
      const A = prSet(),
        k = A[S.sc.pr] ? S.sc.pr : Object.keys(A)[0],
        r = key(S.sc.s, S.sc.k);
      return { k, c: A[k][1].map(([a, g, q]) => ({ r: pc(S.sc.k + a), q, t: spell(r, a, g) + q })) };
    },
    chSty = () =>
      STY[S.ch.sty]
        ? S.ch.sty
        : /^jazz/.test(S.ch.set)
          ? "swing"
          : slots().every((x) => x[1] === "7")
            ? "shuf"
            : "rock",
    scSty = () => (STY[S.sc.sty] ? S.sc.sty : DST[SC[S.sc.s][2]]),
    // the exercise swings when the band does
    feel = (d, st) => (st === "swing" ? swing(d) : d),
    style = () =>
      cur.lick
        ? cur.sty
        : cur.chords
          ? chSty()
          : scSty(),
    backing = () => !!(cur.prog && S.o.bk && !cur.nobk),
    // how many times to play it; 0 is until stopped. Jams and the workout run on their own clock
    RP = () =>
      cur.song ? (whole() && !S.o.loop ? 1 : 0) : wk || cur.jam ? 0 : S.o.loop ? (S.mode === "path" ? 0 : S.o.rep) : S.o.turn && S.o.gtr ? 2 : 1;
  const inR = (p, lo) => lo + pc(p - lo);
  const bkBeat = (t, s, g) => {
    const { c: p, cb } = cur.prog,
      q = g % 4,
      at = Math.floor(g / cb),
      LB = p.length * cb,
      c = p[at % p.length],
      nx = p[(at + 1) % p.length],
      sg = cur.song?.at(g),
      st = sg ? sg.sty : style(),
      last = sg ? g >= sg.b + sg.len - 4 : LB > 8 && g % LB >= LB - 4,
      turn = cb === 2,
      D_ = (k, f, v) => hit(t + f * s, k, v),
      // songs have their own bass part and guitars
      lo = sg || S.o.inst === "bass" ? null : inR(c.r, 28),
      B_ = (f, x, d, v = 1) => {
        if (lo !== null) bnote("bass", lo + x, t + f * s, d * s, 0.62 * v);
      },
      ch = c.iv || CQ[c.q],
      ti = ch[1] ?? 7,
      K_ = (f, d, v = 1) =>
        st !== "drums" && ch.forEach((x, i) => bnote("ep", inR(c.r + x, 54), t + f * s + i * 0.004, d * s, 0.26 * v)),
      G_ = (f, d, v = 1) =>
        !sg && [0, 7, 12].forEach((x, i) => bnote("dist", inR(c.r, 40) + x, t + f * s + i * 0.006, d * s, 0.15 * v));
    if (st === "none") return;
    if (st === "end") {
      if (q === 0) {
        D_("c", 0, 0.7);
        D_("k", 0, 1);
        K_(0, 3.8, 0.8);
      }
      return;
    }
    if (st === "stop") {
      if (q === 0) {
        D_("k", 0, 1);
        D_("s", 0, 0.8);
      }
      return;
    }
    if (sg ? g === sg.b : g % Math.max(8, LB) === 0) D_("c", 0, 0.5);
    if (st === "rock") {
      D_("h", 0, 0.8);
      D_("h", 0.5, 0.5);
      if (q === 0) D_("k", 0, 1);
      if (q === 2) {
        D_("k", 0, 0.9);
        D_("k", 0.5, 0.8);
      }
      if (q % 2) D_("s", 0, 0.9);
      if (last && q === 3) {
        D_("s", 0.5, 0.5);
        D_("s", 0.75, 0.75);
      }
      B_(0, 0, 0.45);
      B_(0.5, 0, 0.42, 0.85);
      if (turn) {
        if (q % 2 === 0) G_(0, 1.7);
      } else {
        if (q === 0) G_(0, 1.4);
        if (q === 1) G_(0.5, 2.4);
      }
    } else if (st === "shuf") {
      D_("r", 0, 0.8);
      D_("r", 2 / 3, 0.5);
      if (q % 2 === 0) D_("k", 0, 0.9);
      else D_("s", 0, 0.8);
      const w = (turn ? [0, 7, 0, 7] : [0, ti, 7, ch[3] === 10 || ti === 3 ? 10 : 9])[q];
      B_(0, w, 0.6);
      if (q === 3) B_(2 / 3, inR(nx.r, 28) - 1 - inR(c.r, 28), 0.25, 0.7);
      if (q === 0) K_(0, 0.45);
      if (q === 1) K_(2 / 3, 0.4, 0.9);
      if (last && q === 3) D_("s", 2 / 3, 0.6);
    } else if (st === "swing") {
      const sk = 0.64;
      D_("r", 0, q % 2 ? 0.85 : 0.65);
      if (q % 2) {
        D_("r", sk, 0.45);
        D_("h", 0, 0.6);
      }
      D_("k", 0, 0.22);
      if (last && q === 3) D_("s", sk, 0.4);
      // a walking bass: root, third, fifth, then a half step from the next root
      const rn = inR(nx.r, 28) - inR(c.r, 28),
        near_ = rn + (rn <= (ch[2] ?? 7) ? 1 : -1);
      B_(0, turn ? [0, near_][q % 2] : [0, ti, ch[2] ?? 7, near_][q], 0.9, q % 2 ? 0.9 : 0.8);
      // the piano answers with the Charleston, and leaves every other bar emptier
      if (q === 0) K_(0, 0.5, 0.75);
      if (turn ? q === 2 : q === 1 && at % 2 === 0) K_(turn ? 0 : sk, 0.3, 0.7);
    } else if (st === "bossa") {
      D_("h", 0, 0.45);
      D_("h", 0.5, 0.3);
      if (q % 2 === 0) D_("k", 0, 0.6);
      else D_("k", 0.5, 0.45);
      const side = Math.floor(g / 4) % 2 ? { 1: 0, 2: 0.5 } : { 0: 0, 1: 0.5, 3: 0 };
      if (side[q] !== undefined) D_("s", side[q], 0.28);
      if (q === 0) {
        B_(0, 0, 1.4);
        K_(0, 1.2, 0.7);
      }
      if (q === 1) {
        B_(0.5, turn ? 0 : (ch[2] ?? 7), 0.45, 0.7);
        K_(0.5, 0.8, 0.6);
      }
      if (q === 2) B_(0, turn ? 0 : (ch[2] ?? 7), 1.4, 0.85);
      if (q === 3) {
        B_(0.5, 0, 0.4, 0.6);
        K_(0, 0.4, 0.6);
      }
    } else if (st === "ball") {
      D_("h", 0, 0.5);
      D_("h", 0.5, 0.32);
      if (q === 0) D_("k", 0, 0.85);
      if (q === 2) {
        D_("k", 0, 0.6);
      }
      if (q === 1) D_("k", 0.5, 0.5);
      if (q % 2) D_("s", 0, 0.62);
      if (q === 0) {
        B_(0, 0, 1.4);
        K_(0, turn ? 1.9 : 3.7);
      }
      if (q === 1) B_(0.5, 0, 0.45, 0.7);
      if (q === 2) {
        B_(0, turn ? 0 : 7, 1.8, 0.85);
        K_(0, 1.8, turn ? 1 : 0.6);
      }
    } else {
      [0, 0.25, 0.5, 0.75].forEach((f, i) => D_("h", f, i === 0 ? 0.75 : i === 2 ? 0.55 : 0.3));
      if (q === 0) {
        D_("k", 0, 1);
        B_(0, 0, 0.4);
        B_(0.75, 12, 0.2, 0.8);
        K_(0.5, 0.2);
      }
      if (q === 1) {
        D_("s", 0, 0.9);
        D_("k", 0.5, 0.7);
        B_(0.5, 0, 0.35);
        D_("s", 0.75, 0.18);
        K_(0.75, 0.2, 0.8);
      }
      if (q === 2) {
        D_("k", 0.5, 0.9);
        B_(0.5, 10, 0.2, 0.8);
        B_(0.75, 12, 0.2, 0.85);
        D_("s", 0.25, 0.16);
      }
      if (q === 3) {
        D_("s", 0, 0.95);
        B_(0, 0, 0.3, 0.7);
        B_(0.5, 7, 0.3, 0.8);
        K_(0.5, 0.25);
      }
    }
  };
  // ---- chords: shapes listed lowest string first, x = not played
  const CQ = {
      "": [0, 4, 7],
      m: [0, 3, 7],
      7: [0, 4, 7, 10],
      m7: [0, 3, 7, 10],
      maj7: [0, 4, 7, 11],
      sus2: [0, 2, 7],
      sus4: [0, 5, 7],
      5: [0, 7],
    },
    CN = [
      ["", "major"],
      ["m", "minor"],
      ["7", "7"],
      ["m7", "minor 7"],
      ["maj7", "major 7"],
      ["sus2", "sus2"],
      ["sus4", "sus4"],
      ["5", "power chord"],
      ["6", "6"],
      ["m6", "minor 6"],
      ["9", "9"],
      ["m9", "minor 9"],
      ["maj9", "major 9"],
      ["13", "13"],
      ["m7♭5", "half-diminished"],
      ["dim7", "diminished 7"],
      ["7♭9", "7♭9"],
      ["7♯9", "7♯9"],
      ["7♯5", "7♯5"],
    ];
  const OC = {
    0: "x32010/x32010",
    2: "xx0232/xx0132",
    4: "022100/023100",
    7: "320003/210003",
    9: "x02220/x01230",
    "9m": "x02210/x02310",
    "2m": "xx0231/xx0231",
    "4m": "022000/023000",
    47: "020100/020100",
    97: "x02020/x02030",
    27: "xx0212/xx0213",
    77: "320001/320001",
    "07": "x32310/x32410",
    117: "x21202/x21304",
    "4m7": "020000/020000",
    "9m7": "x02010/x02010",
    "2m7": "xx0211/xx0211",
    "0maj7": "x32000/x32000",
    "7maj7": "320002/320001",
    "9maj7": "x02120/x02130",
    "2maj7": "xx0222/xx0111",
    "5maj7": "xx3210/xx3210",
    "4maj7": "021100/031200",
    "9sus2": "x02200/x01200",
    "2sus2": "xx0230/xx0130",
    "4sus4": "022200/023400",
    "9sus4": "x02230/x01240",
    "2sus4": "xx0233/xx0134",
  };
  const MV = {
    E: {
      "": "022100/134211",
      m: "022000/134111",
      7: "020100/131211",
      m7: "020000/131111",
      maj7: "0x110x/1x342x",
      sus4: "022200/123411",
      5: "022xxx/134xxx",
      // b is one fret below the root, c two
      6: "0xb10x/2x143x",
      m6: "0xb00x/2x133x",
      13: "0x012x/1x234x",
      "m7♭5": "0x00bx/2x341x",
      dim7: "0xb0bx/2x131x",
      "7♯5": "0x011x/1x234x",
    },
    A: {
      "": "x02220/x12341",
      m: "x02210/x13421",
      7: "x02020/x13141",
      m7: "x02010/x13121",
      maj7: "x02120/x13241",
      sus2: "x02200/x13411",
      sus4: "x02230/x12341",
      5: "x022xx/x134xx",
      6: "x02222/x13333",
      9: "x0b000/x21333",
      m9: "x0c00x/x2134x",
      maj9: "x0b10x/x2143x",
      "m7♭5": "x0101x/x1324x",
      dim7: "x01b1x/x2314x",
      "7♭9": "x0b0bx/x2131x",
      "7♯9": "x0b01x/x2134x",
    },
  };
  const CR = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"],
    cname = (r, q) => (r === 8 && /^m(?!aj)|^dim/.test(q) ? "G♯" : CR[r]) + q;
  const shapes = (r, q) => {
    const o = [],
      u = (s, b) => {
        const [f, g] = s.split("/"),
          v = [...f].map((x) => ({ b: -1, c: -2 })[x] ?? +x);
        if (v.some((x) => x + b < 0)) b += 12;
        return [...f].map((x, i) => (x === "x" ? null : [i, v[i] + b, v[i] + b ? +g[i] : 0])).filter(Boolean);
      };
    if (OC[r + q]) o.push({ t: "Open", n: u(OC[r + q], 0), a: 0 });
    for (const [k, lo] of [
      ["E", 4],
      ["A", 9],
    ]) {
      if (!MV[k][q]) continue;
      const f = pc(r - lo) || 12;
      o.push({ t: `Fret ${f}, root on ${k}`, n: u(MV[k][q], f), a: f });
    }
    return o.sort((a, b) => a.a - b.a);
  };
  // on bass the same chord becomes its notes, one at a time: root, third, fifth, octave
  const btone = (r, q) => {
    const k = NS - 4,
      t = CQ[q][1],
      mn = t === 3;
    let f = pc(r - 4) || 12;
    if (t !== 3 && t < 5 && f + t - 5 < 0) f += 12;
    const o = [[k, f, mn || t === 5 ? 1 : 2]];
    if (t < 7) o.push(mn ? [k, f + 3, 4] : [k + 1, f + t - 5, f + t - 5 ? 1 : 0]);
    const v5 = CQ[q].includes(7) ? 7 : CQ[q].includes(6) ? 6 : CQ[q].includes(8) ? 8 : 7;
    o.push([k + 1, f + v5 - 5, v5 === 6 ? 2 : mn ? 3 : 4], [k + 2, f + 2, 4]);
    return o;
  };
  const CS = {
    first: [
      "First two chords",
      [
        [4, "m"],
        [9, "m"],
      ],
    ],
    folk: [
      "Three easy ones",
      [
        [2, ""],
        [9, ""],
        [4, ""],
      ],
    ],
    camp: [
      "The campfire four",
      [
        [7, ""],
        [2, ""],
        [4, "m"],
        [0, ""],
      ],
    ],
    pop: [
      "Pop, with an F",
      [
        [0, ""],
        [7, ""],
        [9, "m"],
        [5, ""],
      ],
    ],
    sev: [
      "Blues sevenths",
      [
        [9, "7"],
        [2, "7"],
        [9, "7"],
        [4, "7"],
      ],
    ],
    pow: [
      "Power chords",
      [
        [9, "5"],
        [0, "5"],
        [7, "5"],
        [2, "5"],
      ],
    ],
    sus: [
      "Suspended",
      [
        [2, "sus2"],
        [2, ""],
        [2, "sus4"],
        [2, ""],
      ],
    ],
    barre: [
      "All barre chords",
      [
        [11, "m", 0],
        [7, "", 1],
        [2, "", 1],
        [6, "m", 0],
      ],
    ],
    soul: [
      "Smooth sevenths",
      [
        [2, "m7"],
        [7, "7"],
        [0, "maj7"],
        [9, "m7"],
      ],
    ],
    jazz: [
      "Jazz: two, five, one",
      [
        [2, "m7"],
        [7, "7"],
        [0, "maj7"],
        [9, "7"],
      ],
    ],
    jazzy: [
      "Jazz: the rich version",
      [
        [2, "m9"],
        [7, "13"],
        [0, "maj9"],
        [9, "7♯5"],
      ],
    ],
    jazzm: [
      "Jazz: in a minor key",
      [
        [11, "m7♭5"],
        [4, "7♭9"],
        [9, "m6"],
        [9, "m6"],
      ],
    ],
  };
  const SP = {
      one: "One strum a bar",
      four: "Four down strums",
      eight: "Down-up eighths",
      folk: "Down, down-up, up-down-up",
      pick: "Pick one string at a time",
      char: "Charleston, the jazz one",
    },
    BP = {
      one: "Root, once a bar",
      four: "Root on every beat",
      eight: "Root in eighths",
      folk: "Root and fifth",
      pick: "Chord notes",
      char: "Charleston, the jazz one",
    };
  const slots = () => {
    const s = S.ch.set === "own" ? S.ch.sl : (CS[S.ch.set] || CS.first)[1];
    return s.filter((x) => x && x[0] >= 0).slice(0, 8);
  };
  // strums as [beat, length, stroke]
  const STRUM = {
    folk: [[0, 1, "D"], [1, 0.5, "D"], [1.5, 1, "U"], [2.5, 0.5, "U"], [3, 0.5, "D"], [3.5, 0.5, "U"]],
    two: [[0, 2, "D"], [2, 2, "D"]],
    char: [[0, 1.5, "D"], [1.5, 0.5, "D"]],
    push: [[0, 1, "D"], [1, 2, "D"], [3, 1, "D"]],
    gap: [[0, 1, "D"], [1, 0.5, "D"], [1.5, 0.5, "U"], [2, 1, "D"], [3, 0.5, "D"], [3.5, 0.5, "U"]],
    stab: [[0, 1.5, "D"], [1.5, 0.5, "U"], [2, 1, "D"], [3, 0.5, "D"], [3.5, 0.5, "U"]],
  };
  const chordDrill = () => {
    const d0 = { ton: true };
    tuneFor(d0);
    const sl = slots(),
      cb = S.ch.cb,
      sh = pc(OP[0] - STD[NS][0]),
      b_ = isB(),
      C = sl.map(([r, q, i, own]) => {
        if (own && !b_) {
          const z = readShape(own);
          if (!z.err) return { ...nameShape(z.n), n: z.n, L: [], k: 0, own };
        }
        if (!CQ[q]) q = "";
        const L_ = b_ ? [{ t: "", n: btone(r, q) }] : shapes(r, q),
          k = Math.min(i || 0, L_.length - 1);
        return { r, q, iv: CQ[q], t: cname(r, q), n: L_[k].n, L: L_, k };
      });
    if (!C.length)
      return {
        ...d0,
        id: "ch-none",
        name: "No chords yet",
        sub: "Chord practice",
        desc: "Choose a chord below, or write your own.",
        ev: [],
        len: 4,
        min: 1,
        start: 60,
        goal: 0,
        tips: [],
      };
    const p2 = S.ch.pat2,
      reps = p2 ? (C.length < 2 ? 4 : 2) : (C.length * cb) % 4 ? 2 : 1,
      ev = [],
      len = C.length * cb * reps,
      pat1 = S.ch.pat,
      all = [...Array(reps)].flatMap(() => C);
    all.forEach((c, j) => {
      const b0 = j * cb,
        pat = p2 && j >= all.length / 2 ? p2 : pat1,
        n = c.n,
        m = n.length,
        A_ = (b, d, ns, st) => {
          if (b < cb - 1e-6) ev.push({ b: b0 + b, d: Math.min(d, cb - b), n: ns, st, ch: j % C.length });
        },
        up = n.slice(-4);
      for (let q = 0; q < cb; q += 4) {
        if (b_) {
          const R = [n[0]],
            F = [n[m - 2]];
          if (pat === "one") A_(q, 4, R, "D");
          else if (pat === "four") [0, 1, 2, 3].forEach((x) => A_(q + x, 1, R, x % 2 ? "U" : "D"));
          else if (pat === "eight") for (let x = 0; x < 8; x++) A_(q + x / 2, 0.5, R, x % 2 ? "U" : "D");
          else if (pat === "folk")
            [0, 1, 2, 3].forEach((x) => A_(q + x, 1, x % 2 ? F : R, x % 2 ? "U" : "D"));
          else if (pat === "char") STRUM.char.forEach(([x, d, z]) => A_(q + x, d, R, z));
          else for (let x = 0; x < 4; x++) A_(q + x, 1, [n[[0, 1, m - 2, m - 1][x]]], x % 2 ? "U" : "D");
        } else if (pat === "one") A_(q, 4, n, "D");
        else if (STRUM[pat])
          STRUM[pat].forEach(([x, d, s]) => A_(q + x, d, s === "U" ? up : n, s));
        else if (pat === "four") [0, 1, 2, 3].forEach((x) => A_(q + x, 1, n, "D"));
        else if (pat === "eight")
          for (let x = 0; x < 8; x++) A_(q + x / 2, 0.5, x % 2 ? up : n, x % 2 ? "U" : "D");
        else
          [0, m - 3, m - 2, m - 1, m - 2, m - 3, m - 2, m - 1].forEach((x, i) =>
            A_(q + i / 2, 0.5, [n[Math.max(0, x)]], i % 2 ? "U" : "D"),
          );
      }
    });
    const pat = pat1;
    if (!b_ && pat === "pick") ev.forEach((e) => (e.ring = 1));
    const std = OP[0] === STD[NS][0];
    return {
      ...d0,
      id: `ch-${b_ ? "b-" : ""}${sl.map((x) => (x[3] ? "s" + x[3].replace(/ /g, "_") : x[0] + x[1])).join(".")}-${pat}-${cb}${p2 ? "-" + p2 : ""}`,
      name: C.map((c) => c.t).join(", "),
      sub: "Chord practice",
      desc:
        (b_
          ? "On bass, a chord is a set of notes to choose from. Learn where they sit around the root."
          : "Change on the beat, even if a few strings buzz. Clean comes after on time.") +
        (std ? "" : " Chords are named by their shape, as in standard tuning."),
      ev,
      len,
      min: [pat, p2 || pat].every((x) => x === "one" || x === "four" || x === "two" || x === "push") || (b_ && pat !== "eight" && p2 !== "eight" && pat !== "char") ? 1 : 0.5,
      lab: p2 ? [[0, ""], [len / 2, b_ ? "Twice as many" : "New strum"]] : undefined,
      start: 60,
      goal: cb === 2 ? 100 : cb === 8 ? 140 : 120,
      tips: b_
        ? [
            "Aim for the root right as the chord changes.",
            "The third is the note that makes a chord sound major or minor.",
          ]
        : [
            "Look at the next chord before you get there.",
            "Find a finger that stays put, or slides along one string, between two chords.",
            "If one change keeps failing, open Options and loop just those two bars.",
          ],
      chords: C,
      map: C[0]?.n || [],
      root: C[0] ? pc(C[0].r + sh) : 0,
      prog: { cb, c: C.map((c) => ({ r: pc(c.r + sh), q: c.q, iv: c.iv, t: c.t })) },
      sync: true,
    };
  };
  const cbox = (c, i) => {
    const n = c.n,
      fr = n.map((x) => x[1]).filter((f) => f > 0),
      hi = Math.max(...fr, 1),
      lo = hi <= 4 ? 1 : Math.min(...fr),
      R = Math.max(4, hi - lo + 1),
      W_ = NS - 1,
      X_ = (s) => 24 + (S.o.left ? W_ - s : s) * (100 / W_),
      Y = (f) => 30 + f * 22;
    let o = `<svg viewBox="-6 0 160 ${40 + R * 22}" role="img" aria-label="${c.t} chord shape">`;
    for (let s = 0; s < NS; s++) o += `<path d="M${X_(s)} 30V${Y(R)}" stroke="#d9d4c8" stroke-width="1.6"/>`;
    for (let f = 0; f <= R; f++)
      o += `<path d="M24 ${Y(f)}H124" stroke="#d9d4c8" stroke-width="${f === 0 && lo === 1 ? 6 : 1.6}"/>`;
    if (lo > 1)
      o += `<text x="${S.o.left ? 136 : 12}" y="${Y(0.5) + 5}" fill="#fff" font-size="14" font-weight="700" text-anchor="${S.o.left ? "start" : "end"}">${lo}</text>`;
    const on_ = new Set(n.map((x) => x[0]));
    for (let s = 0; s < NS; s++)
      if (!on_.has(s) && !isB())
        o += `<text x="${X_(s)}" y="20" fill="#cbc6bd" font-size="14" text-anchor="middle">×</text>`;
    const G1 = n.filter((x) => x[2] === 1 && x[1] > 0),
      b1 = G1.filter((x) => x[1] === G1[0]?.[1]);
    if (b1.length > 1 && !isB())
      o += `<path d="M${X_(b1[0][0])} ${Y(b1[0][1] - lo + 0.5)}H${X_(b1[b1.length - 1][0])}" stroke="${FC[1]}" stroke-width="16" stroke-linecap="round"/>`;
    n.forEach(([s, f, g]) => {
      o += f
        ? `<circle cx="${X_(s)}" cy="${Y(f - lo + 0.5)}" r="9.5" fill="${FC[g]}"/><text x="${X_(s)}" y="${Y(f - lo + 0.5) + 5}" fill="${INK[g]}" font-size="13" font-weight="700" text-anchor="middle">${g}</text>`
        : `<circle cx="${X_(s)}" cy="15" r="5" fill="none" stroke="#fff" stroke-width="2"/>`;
    });
    return o + "</svg>";
  };
  // ---- write your own chord: read a shape such as x32010 or "x 10 12 12 11 10", then work out its name
  const TP = [
    ["", [0, 4, 7]],
    ["m", [0, 3, 7]],
    ["5", [0, 7]],
    ["7", [0, 4, 7, 10]],
    ["m7", [0, 3, 7, 10]],
    ["maj7", [0, 4, 7, 11]],
    ["sus4", [0, 5, 7]],
    ["sus2", [0, 2, 7]],
    ["6", [0, 4, 7, 9]],
    ["m6", [0, 3, 7, 9]],
    ["add9", [0, 4, 7, 2]],
    ["m(add9)", [0, 3, 7, 2]],
    ["9", [0, 4, 7, 10, 2]],
    ["m9", [0, 3, 7, 10, 2]],
    ["maj9", [0, 4, 7, 11, 2]],
    ["7sus4", [0, 5, 7, 10]],
    ["dim", [0, 3, 6]],
    ["dim7", [0, 3, 6, 9]],
    ["m7♭5", [0, 3, 6, 10]],
    ["aug", [0, 4, 8]],
    ["m(maj7)", [0, 3, 7, 11]],
    ["7♯9", [0, 4, 7, 10, 3]],
    ["6/9", [0, 4, 7, 9, 2]],
    // from here on the lowest note must be the root: over another bass note these names mislead
    ["7sus2", [0, 2, 7, 10]],
    ["maj7sus2", [0, 2, 7, 11]],
    ["m(add11)", [0, 3, 7, 5]],
    ["m(add9,11)", [0, 3, 7, 2, 5]],
    ["m7(11)", [0, 3, 7, 10, 5]],
    ["m11", [0, 3, 7, 10, 2, 5]],
    ["m6/9", [0, 3, 7, 9, 2]],
    ["add11", [0, 4, 7, 5]],
    ["add9,11", [0, 4, 7, 2, 5]],
    ["maj13", [0, 4, 7, 11, 9]],
    ["maj7♯11", [0, 4, 7, 11, 6]],
    ["maj9♯11", [0, 4, 7, 11, 2, 6]],
    ["maj9(13)", [0, 4, 7, 11, 2, 9]],
    ["13", [0, 4, 7, 10, 9]],
    ["9(13)", [0, 4, 7, 10, 2, 9]],
    ["9sus4", [0, 5, 7, 10, 2]],
    ["7♭9", [0, 4, 7, 10, 1]],
    ["7♯5", [0, 4, 8, 10]],
  ];
  const TPB = TP.findIndex((z) => z[0] === "7sus2");
  TP.forEach(([q, v]) => (CQ[q] = CQ[q] || v));
  const readShape = (t) => {
    const x = t.trim().toLowerCase(),
      a = /[\s,\-]/.test(x) ? x.split(/[\s,\-]+/).filter(Boolean) : x.split("");
    if (!x) return { err: `Type ${NS} numbers, lowest string first. Use x for a string you don’t play.` };
    if (a.some((v) => !/^(x|\d{1,2})$/.test(v))) return { err: "Use only fret numbers and x, like x32010." };
    if (a.length !== NS)
      return {
        err: `That’s ${a.length} string${a.length === 1 ? "" : "s"}. It needs ${NS}. Put spaces between numbers for frets above 9.`,
      };
    const n = a.map((v, i) => (v === "x" ? null : [i, +v, 0])).filter(Boolean);
    if (n.length < 2) return { err: "Play at least two strings." };
    if (n.some((v) => v[1] > 22)) return { err: "That’s higher than fret 22." };
    const fr = n.filter((v) => v[1]).map((v) => v[1]),
      e = [{ b: 0, d: 1, n }];
    suggest(e);
    return {
      n,
      wide: fr.length && Math.max(...fr) - Math.min(...fr) > 4,
      s: a.join(a.some((v) => v.length > 1) ? " " : ""),
    };
  };
  const nameShape = (n) => {
    const m = n.map(([s, f]) => STD[NS][s] + f),
      b = pc(Math.min(...m)),
      S_ = [...new Set(m.map(pc))];
    let best = null;
    for (const r of S_)
      for (const [q, iv] of TP) {
        const w = iv.map((x) => pc(r + x));
        if (r !== b && TP.findIndex((z) => z[0] === q) >= TPB) continue;
        if (S_.some((x) => !w.includes(x))) continue;
        const miss = w.filter((x) => !S_.includes(x));
        if (miss.length > 1 || (miss.length && (miss[0] !== pc(r + 7) || iv.length < 4))) continue;
        const v = 10 - (r === b ? 0 : 3) - miss.length * 4 - TP.findIndex((z) => z[0] === q) * 0.05;
        if (!best || v > best.v) best = { v, r, q };
      }
    if (best)
      return {
        r: best.r,
        q: best.q,
        iv: CQ[best.q],
        t: cname(best.r, best.q) + (best.r === b ? "" : "/" + CR[b]),
      };
    // no name in the list: say what it is built on and what is added. "m?" keeps a minor chord minor for the ideas below
    const iv = [0, ...S_.map((x) => pc(x - b)).filter(Boolean).sort((x, y) => x - y)],
      mn = iv.includes(3) && !iv.includes(4),
      base = mn ? [0, 3, 7] : iv.includes(4) ? [0, 4, 7] : [0, 7],
      ADD = { 1: "♭9", 2: "9", 3: "♯9", 5: "11", 6: "♯11", 8: "♭13", 9: "13", 10: "7", 11: "maj7" };
    return {
      r: b,
      q: mn ? "m?" : "?",
      iv,
      t: `${cname(b, mn ? "m" : base.length < 3 ? "5" : "")}(${iv.filter((x) => !base.includes(x)).map((x) => ADD[x]).join(",")})`,
    };
  };
  // ---- what could come next: guess the key, then weigh the usual moves, shared notes and a few borrowed chords
  const isMin = (q) => /^m(?!aj)|^dim/.test(q),
    FAM = (q) => (isMin(q) ? "m" : ""),
    // sus and power chords have no third, so they fit a major or a minor spot
    bare = (iv) => !iv.includes(3) && !iv.includes(4),
    dom = (iv) => iv.includes(4) && iv.includes(10),
    // chords that lean on another chord: sevenths, and sus chords with a seventh
    leans = (iv) => iv.includes(10) && !iv.includes(3);
  const DEG = {
    maj: [
      [0, ""],
      [2, "m"],
      [4, "m"],
      [5, ""],
      [7, ""],
      [9, "m"],
    ],
    min: [
      [0, "m"],
      [3, ""],
      [5, "m"],
      [7, "m"],
      [8, ""],
      [10, ""],
    ],
  };
  const keyOf = (C) => {
    let b = null;
    for (let k = 0; k < 12; k++)
      for (const md of ["maj", "min"]) {
        const set = new Set(
          (md === "maj" ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10]).map((x) => pc(k + x)),
        );
        let v = 0;
        C.forEach((c, i) => {
          const T = c.iv.map((x) => pc(c.r + x)),
            hit = T.filter((x) => set.has(x)).length / T.length,
            dg = DEG[md].some(([d, q]) => pc(k + d) === c.r && (q === FAM(c.q) || bare(c.iv)));
          v += hit + (dg ? 0.6 : 0);
          if (leans(c.iv) && pc(k + 7) === c.r) v += 0.45;
          if (md === "min" && pc(k + 7) === c.r && c.iv.includes(4)) v += 0.35;
          if (c.r === k && (c.q === "5" || FAM(c.q) === (md === "maj" ? "" : "m")))
            v += (i === 0 ? 0.5 : 0.25) + (i === C.length - 1 ? 0.1 : 0);
        });
        v /= C.length;
        if (C.length > 1 && C.every((c) => c.q === "7") && k === C[0].r && md === "maj") v += 9;
        if (!b || v > b.v + 1e-9) b = { v, k, md };
      }
    return b;
  };
  const MOVE = {
    maj: {
      0: { 5: 1, 7: 0.95, 9: 0.9, 2: 0.55, 4: 0.45 },
      2: { 7: 1, 5: 0.55, 0: 0.45, 9: 0.4, 4: 0.3 },
      4: { 9: 1, 5: 0.85, 2: 0.4, 7: 0.3, 0: 0.25 },
      5: { 0: 0.95, 7: 1, 2: 0.6, 9: 0.5, 4: 0.25 },
      7: { 0: 1, 9: 0.8, 5: 0.65, 2: 0.3, 4: 0.35 },
      9: { 5: 1, 2: 0.75, 7: 0.75, 4: 0.45, 0: 0.5 },
    },
    min: {
      0: { 8: 1, 10: 0.9, 5: 0.9, 3: 0.7, 7: 0.7 },
      3: { 10: 1, 8: 0.85, 0: 0.6, 5: 0.55, 7: 0.35 },
      5: { 0: 1, 7: 0.85, 10: 0.7, 8: 0.5, 3: 0.45 },
      7: { 0: 1, 8: 0.7, 5: 0.6, 3: 0.3, 10: 0.35 },
      8: { 10: 1, 3: 0.85, 0: 0.7, 5: 0.6, 7: 0.5 },
      10: { 0: 1, 8: 0.8, 3: 0.85, 5: 0.5, 7: 0.3 },
    },
  };
  // ---- shapes that suit the chord before them. A chord with color (added notes, open strings ringing) followed by a
  // plain beginner shape sounds wrong even when the chord is right, so this looks for a playable shape near the same
  // hand position that holds on to as many ringing notes as it can, and only adds notes the key allows
  // Only for chords someone wrote or added from the ideas: a chord picked from the menu keeps the shapes everyone learns
  const rich = (c) => !isB() && !!c.own && (new Set(c.iv).size > 3 || !["", "m", "5"].includes(c.q));
  const voicing = (last, r, q, K) => {
    const T = STD[NS],
      fam = FAM(q),
      set = new Set((K.md === "maj" ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10]).map((x) => pc(K.k + x))),
      core = CQ[q],
      // added notes that flatter each kind of chord. Left out on purpose: a 4th over a major third, a ♭9 or ♭6 over minor
      add = (fam ? [2, 5, 10] : dom(core) ? [2, 9] : [2, 9, 11, 6]).filter((x) => set.has(pc(r + x))),
      ok = new Set([...core, ...add].map((x) => pc(r + x))),
      third = pc(r + core[1]),
      L = Array(NS).fill(null);
    last.n.forEach(([x, f]) => (L[x] = f));
    const lf = L.filter((f) => f),
      lp = lf.length ? Math.min(...lf) : 1,
      cnt = last.n.length,
      size = new Set(last.iv).size,
      seen = new Set();
    let best = null;
    const weigh = (a) => {
      const id = a.join();
      if (seen.has(id)) return;
      seen.add(id);
      const on_ = a.map((f, x) => [x, f]).filter((x) => x[1] !== null);
      if (on_.length < Math.max(4, cnt - 1)) return;
      const m = on_.map(([x, f]) => T[x] + f),
        P_ = new Set(m.map(pc));
      if (P_.size < 3 || !P_.has(third) || (dom(core) && !P_.has(pc(r + 10)))) return;
      if (m.some((v) => v < m[0])) return;
      const fr = on_.filter((x) => x[1]),
        lo = fr.length ? Math.min(...fr.map((x) => x[1])) : 0,
        low = fr.filter((x) => x[1] === lo).map((x) => x[0]),
        bar = low.length > 1 && !on_.some(([x, f]) => !f && x > low[0]),
        fing = bar ? fr.length - low.length + 1 : fr.length;
      if (fing > 4) return;
      let v = -0.12 * fing - (bar ? 0.3 : 0),
        gaps = 0;
      for (let x = on_[0][0]; x < NS; x++) if (a[x] === null) gaps++;
      v -= gaps * (L.slice(last.n[0][0]).includes(null) ? 0.35 : 0.7);
      a.forEach((f, x) => {
        if (f === null || L[x] === null) return;
        if (f === L[x]) v += f ? 0.8 : 1;
        else v -= Math.min(5, Math.abs(f - L[x])) * 0.07;
      });
      if (lo) v -= Math.abs(lo - lp) * 0.12;
      v -= Math.abs(P_.size - size) * 0.35;
      if (!P_.has(pc(r + core[2]))) v -= 0.3;
      if (P_.has(pc(r + 6)) && !fam) v -= 0.5;
      for (let i = 0; i < m.length; i++)
        for (let j = i + 1; j < m.length; j++) {
          const d = Math.abs(m[j] - m[i]);
          if (d === 13 || d === 25) v -= 2.5;
          else if (d === 1) v -= 0.9;
          else if (d && d < 5 && Math.min(m[i], m[j]) < 45) v -= 0.5;
        }
      if (best && v <= best.v) return;
      const n = on_.map(([x, f]) => [x, f, 0]),
        w = nameShape(n);
      if (w.r !== r || w.t.includes("/" + CR[pc(m[0])]) || !CQ[w.q] || FAM(w.q) !== fam) return;
      best = { v, n, q: w.q, t: w.t, iv: w.iv };
    };
    for (let s0 = 0; s0 <= NS - 4; s0++)
      for (let f0 = pc(r - T[s0]); f0 <= 12; f0 += 12)
        for (let lo = f0 ? Math.max(1, f0 - 3) : 1; lo <= (f0 || 9); lo++) {
          const a = Array(NS).fill(null);
          a[s0] = f0;
          const go = (x, gaps) => {
            if (x === NS) return weigh([...a]);
            for (let f = lo; f <= lo + 3; f++)
              if (ok.has(pc(T[x] + f))) {
                a[x] = f;
                go(x + 1, gaps);
              }
            if (ok.has(pc(T[x]))) {
              a[x] = 0;
              go(x + 1, gaps);
            }
            a[x] = null;
            if (gaps < 1) go(x + 1, gaps + 1);
          };
          go(s0 + 1, 0);
        }
    if (!best) return null;
    suggest([{ n: best.n }]);
    return best;
  };
  const nextChords = (C) => {
    if (!C.length) return null;
    const K = keyOf(C),
      k = K.k,
      last = C[C.length - 1],
      blues = C.length > 1 && C.every((c) => c.q === "7"),
      pow = C.every((c) => c.q === "5"),
      sev = !blues && !rich(last) && C.filter((c) => /7|9/.test(c.q)).length * 2 > C.length,
      col = !blues && !pow && rich(last),
      nmK = (K.md === "min" ? KN.min : KN.maj)[k] + (K.md === "min" ? " minor" : " major"),
      dl = pc(last.r - k),
      O = [];
    const add = (d, q, w, why, out) => {
      const r = pc(k + d);
      if (r === last.r && (q === last.q || FAM(q) === FAM(last.q))) return;
      if (O.some((o) => o.r === r && FAM(o.q) === FAM(q))) return;
      const V_ = col ? voicing(last, r, q, K) : null,
        T = (V_ ? V_.iv : CQ[q]).map((x) => pc(r + x)),
        L_ = last.iv.map((x) => pc(last.r + x)),
        sh = T.filter((x) => L_.includes(x)).length,
        held = V_ ? V_.n.filter(([x, f]) => last.n.some((z) => z[0] === x && z[1] === f)).length : 0;
      O.push({
        r,
        q,
        out: !!out,
        v: w + sh * 0.1,
        sh,
        why: typeof why === "function" ? why(sh, held) : why,
        t: V_ ? V_.t : cname(r, q),
        n: V_?.n,
      });
    };
    const Q7 = (d, q) =>
        blues
          ? "7"
          : pow
            ? "5"
            : sev
              ? q === "m"
                ? "m7"
                : d === (K.md === "maj" ? 7 : 10)
                  ? "7"
                  : "maj7"
              : q,
      mv = MOVE[K.md][dl] || {},
      home = cname(k, Q7(0, K.md === "min" ? "m" : ""));
    const say = (d, sh, held = 0) =>
      d === 0
        ? "Comes home. A good place to end or start again."
        : d === 7 && (K.md === "maj" || blues)
          ? `Builds tension that wants to go back to ${home}.`
          : held >= 2
            ? `${["Two", "Three", "Four", "Five"][held - 2]} strings stay exactly where they are, so it flows out of ${last.t}.`
          : sh >= 2
            ? `Shares ${["two", "three", "four", "five", "six"][sh - 2]} notes with ${last.t}, so it moves gently.`
            : sh === 1
              ? `Shares one note with ${last.t}. A stronger step.`
              : `No notes in common with ${last.t}, so it feels like a clear move.`;
    if (blues)
      [
        [0, 1],
        [5, 0.95],
        [7, 0.9],
      ].forEach(([d, w]) => add(d, "7", dl === d ? 0 : w, (sh) => say(d, sh)));
    else DEG[K.md].forEach(([d, q]) => add(d, Q7(d, q), mv[d] ?? 0.4, (sh, held) => say(d, sh, held)));
    const A7 = pow ? "5" : "7",
      MJ = pow ? "5" : "",
      MN = pow ? "5" : "m";
    if (K.md === "maj") {
      add(10, MJ, 0.6, "A rock move, borrowed from outside the key.", 1);
      if (!pow && !blues) {
        add(5, "m", dl === 5 ? 0.95 : 0.6, "The sad version of the usual chord. Bittersweet.", 1);
        add(4, A7, dl === 0 || dl === 4 ? 0.75 : 0.5, `Pulls hard towards ${cname(pc(k + 9), "m")}.`, 1);
        add(
          2,
          A7,
          dl === 9 || dl === 2 ? 0.7 : 0.45,
          `Bright, and pulls towards ${cname(pc(k + 7), "")}.`,
          1,
        );
      }
      add(8, MJ, 0.55, "Big and cinematic. Outside the key on purpose.", 1);
      if (blues) add(8, "7", 0.6, `Slides down nicely to ${cname(pc(k + 7), "7")}.`, 1);
    } else {
      add(
        7,
        A7,
        dl === 5 || dl === 8 ? 0.95 : 0.75,
        `Much stronger pull back to ${home} than the usual minor chord.`,
        1,
      );
      if (!pow) add(5, "", 0.65, "Lifts the mood without leaving the key’s home note.", 1);
      add(1, MJ, 0.5, "Dark and heavy, a half step above home.", 1);
    }
    O.sort((a, b) => b.v - a.v);
    return { key: nmK, K, all: O, safe: O.filter((o) => !o.out).slice(0, 4), bold: O.filter((o) => o.out).slice(0, 2) };
  };
  // ---- make your own: read ASCII tab
  const readTab = (txt, npb, sp) => {
    const nm = isB() ? "bass" : "guitar",
      W0 = [];
    let pmL = null;
    for (const l of txt.split(/\r?\n/).map((x) => x.replace(/\t/g, " ").trimEnd())) {
      // a line that starts with PM marks palm mutes for the strings below it
      if (/^\s*P\.?\s?M\b/i.test(l)) {
        pmL = l;
        continue;
      }
      const t = l.replace(/^\s*[A-Ga-g][#b♯♭]?\s*(?=[|:\-\d])/, "").replace(/^\s*(?=[|\-])/, "");
      if (!/[-|]/.test(t) || (t.match(/[-|\dhprsxv~b/\\()½]/g) || []).length < t.length * 0.7 || t.length <= 2) continue;
      W0.push({ t, o: l.length - t.length, pm: pmL });
      pmL = null;
    }
    if (!W0.length) return { err: "Type or paste some tab, or tap the neck to add notes." };
    if (W0.length % NS)
      return {
        err: `Found ${W0.length} tab line${W0.length === 1 ? "" : "s"}. Your ${nm} needs ${NS} lines, one for each string.`,
      };
    const G = Array(NS).fill(""),
      PMc = new Set();
    for (let i = 0; i < W0.length; i += NS) {
      const { o: o0, pm } = W0[i],
        at0 = G[0].length;
      const blk = W0.slice(i, i + NS).map(({ t: l }) => {
          const e = l.lastIndexOf("|");
          const z = l.slice(e + 1);
          return e > 0 && (!/\d/.test(z) || /^\s*\(?\s*(x\s*\d+|\d+\s*(x|times))\s*\)?\s*$/i.test(z))
            ? l.slice(0, e + 1)
            : l;
        }),
        w = Math.max(...blk.map((l) => l.length));
      if (pm) {
        const cut = o0 + (blk[0].startsWith("|") && G[0].endsWith("|") ? 1 : 0);
        for (const m of pm.matchAll(/P\.?\s?M\.?[-.]*\|?/gi))
          for (let x = m.index; x < m.index + m[0].length; x++) PMc.add(at0 + x - cut);
      }
      blk.forEach((l, k) => {
        G[k] += (l.startsWith("|") && G[k].endsWith("|") ? l.slice(1) : l).padEnd(
          l.startsWith("|") && G[k].endsWith("|") ? w - 1 : w,
          "-",
        );
      });
    }
    // bends (7b, 7b9, 7b9r7, 7bfull) and vibrato (7~): note them, then blank them out so only frets are left
    const MK = G.map((l, k) => {
      const o = {};
      G[k] = l.replace(
        /(\d+)(b(?:\((?:1\/2|½|full|\d+)\)|1\/2|½|full|\d+)?)?(r\(?\d*\)?)?(-{0,2}~+|v+)?/gi,
        (all, f, b, r, v, i) => {
          if (!b && (r || !v)) return all;
          const L2 = f.length > 1 && +f.slice(-2) >= 10 && +f.slice(-2) <= 24 ? 2 : 1,
            fr = +f.slice(-L2),
            to = b ? b.slice(1).replace(/[()]/g, "") : "",
            back = r?.match(/\d+/)?.[0];
          o[i + f.length - L2] = {
            bd: !b ? 0 : to === "1/2" || to === "½" ? 1 : +to > fr && +to - fr < 5 ? +to - fr : 2,
            rl: !!r,
            vb: !!v,
          };
          const keep = back && +back !== fr ? r.replace(/[r()]/gi, "-") : "-".repeat((r || "").length);
          return f + "-".repeat((b || "").length) + keep + "-".repeat((v || "").length);
        },
      );
      return o;
    });
    const w = Math.max(...G.map((l) => l.length)),
      cols = [],
      bars = [],
      bad = 0,
      TK = G.map((l) => {
        const o = {};
        for (const m of l.matchAll(/\d+/g))
          for (let i = 0; i < m[0].length;) {
            const v = +m[0].slice(i, i + 2),
              L2 = i + 1 < m[0].length && v >= 10 && v <= 24 ? 2 : 1;
            o[m.index + i] = [+m[0].slice(i, i + L2), L2];
            i += L2;
          }
        return o;
      });
    for (let c = 0; c < w; c++) {
      if (G.every((l) => l[c] === "|" || l[c] === undefined)) {
        bars.push(c);
        continue;
      }
      const n = [];
      let two = false,
        rest = false;
      G.forEach((l, k) => {
        if (l[c] === "r") rest = true;
        const q = TK[k][c];
        if (!q) return;
        if (q[1] === 2) two = true;
        n.push({ s: NS - 1 - k, f: q[0], t: l[c - 1] || "", k: MK[k][c] });
      });
      if (!n.length) {
        if (rest) cols.push({ c, n: [], two: false });
        continue;
      }
      const pr = cols[cols.length - 1];
      if (pr && pr.c === c - 1 && pr.two && pr.n.length && n.every((q) => !pr.n.some((z) => z.s === q.s))) {
        pr.n.push(...n);
        continue;
      }
      cols.push({ c, n, two });
    }
    if (!cols.some((c) => c.n.length))
      return { err: "No notes yet. Put fret numbers on the lines, or tap the neck." };
    const d = 1 / npb,
      at = [];
    let len;
    if (sp) {
      const inner = bars.filter((b) => b > 0),
        st = [bars[0] === 0 ? 0 : -1, ...inner];
      if (st[st.length - 1] >= w - 1) st.pop();
      const cut = st.map((b, i) => [b, st[i + 1] ?? w]),
        off = Math.max(
          1,
          Math.min(
            ...cols.map((c) => {
              const q = cut.find(([a, z]) => c.c > a && c.c < z) || cut[0];
              return c.c - q[0];
            }),
          ),
        );
      if (inner.length) {
        cols.forEach((c, i) => {
          const bi = Math.max(
              0,
              cut.findIndex(([a, z]) => c.c > a && c.c < z),
            ),
            [a, z] = cut[bi],
            k = Math.round(((c.c - a - off) / Math.max(1, z - a - 1)) * 4 * npb);
          at[i] = Math.max(i ? at[i - 1] + 1 : 0, bi * 4 * npb + k);
        });
        len = cut.length * 4;
      } else {
        const g = Math.max(
          1,
          Math.min(
            ...cols
              .slice(1)
              .map((c, i) => c.c - cols[i].c)
              .filter((x) => x > 1),
            99,
          ),
        );
        cols.forEach(
          (c, i) =>
            (at[i] = i ? at[i - 1] + Math.max(1, Math.round((c.c - cols[i - 1].c) / (g === 99 ? 1 : g))) : 0),
        );
      }
    } else cols.forEach((c, i) => (at[i] = i));
    const end = (at[at.length - 1] + 1) * d;
    len = Math.max(len || 0, Math.ceil((end - 1e-6) / 4) * 4);
    const ev = [];
    cols.forEach((c, i) => {
      if (!c.n.length) return;
      const b = at[i] * d,
        nx = i < cols.length - 1 ? at[i + 1] * d : len,
        t = (c.n.find((q) => /[hps/\\]/.test(q.t)) || c.n[0]).t,
        bent = c.n.filter((q) => q.k?.bd),
        e = {
        b,
        d: Math.min(nx - b, 4),
        n: c.n.sort((x, y) => x.s - y.s).map((q) => [q.s, q.f, 0]),
        st: t === "h" ? "H" : t === "p" ? "P" : at[i] % 2 ? "U" : "D",
        sl: t === "/" || t === "\\" || t === "s",
      };
      if (bent.length) {
        e.bd = bent[0].k.bd;
        e.rl = bent[0].k.rl;
        if (bent.length < c.n.length) e.bs = bent.map((q) => q.s);
      }
      if (c.n.some((q) => q.k?.vb)) e.vb = true;
      if (PMc.has(c.c)) e.pm = true;
      // with nothing to slide from, a slide scoops in from two frets away
      if (e.sl && c.n[0].f) {
        const w0 = ev.at(-1)?.n.find((x) => x[0] === c.n[0].s);
        e.from = w0?.[1] ? w0[1] - c.n[0].f : t === "\\" ? 2 : -Math.min(2, c.n[0].f - 1);
        e.scoop = !w0?.[1];
      }
      ev.push(e);
    });
    if (ev.length > 800) return { err: "That’s more than 800 notes. Try one section at a time." };
    suggest(ev);
    return { ev, len, min: d, bad };
  };
  // pick a hand position for every note so the hand moves as little as possible
  const suggest = (ev) => {
    const E_ = ev.map((e) => e.n.map((n) => n[1]).filter((f) => f > 0)),
      HI = 22,
      cost = (fs, p) => fs.reduce((a, f) => a + (f < p ? (p - f) * 2 : f > p + 3 ? (f - p - 3) * 1.2 : 0), 0);
    let C = [],
      bk = [];
    E_.forEach((fs, i) => {
      const row = [],
        from = [];
      for (let p = 1; p <= HI; p++) {
        let m = 1e9,
          w = p;
        if (!i) m = 0;
        else
          for (let q = 1; q <= HI; q++) {
            const v = C[i - 1][q] + (q === p ? 0 : 0.8 + Math.abs(p - q) * 0.5);
            if (v < m - 1e-9 || (Math.abs(v - m) < 1e-9 && q === p)) {
              m = v;
              w = q;
            }
          }
        row[p] = m + cost(fs, p);
        from[p] = w;
      }
      C.push(row);
      bk.push(from);
    });
    if (!C.length) return;
    let p = 1;
    for (let q = 1; q <= HI; q++) if (C[C.length - 1][q] < C[C.length - 1][p]) p = q;
    for (let i = ev.length - 1; i >= 0; i--) {
      const n = ev[i].n,
        fr = n.filter((x) => x[1] > 0);
      if (fr.length < 2) fr.forEach((x) => (x[2] = Math.max(1, Math.min(4, x[1] - p + 1))));
      else {
        const L = Math.min(...fr.map((x) => x[1])),
          low = fr.filter((x) => x[1] === L),
          barre = fr.length > 4 || (low.length === fr.length && fr.length > 2);
        let g = 0;
        [...fr]
          .sort((a, b) => a[1] - b[1] || a[0] - b[0])
          .forEach((x) => {
            if (barre && x[1] === L) {
              x[2] = 1;
              g = 1;
              return;
            }
            g = Math.min(4, Math.max(g + 1, x[1] - L + 1));
            x[2] = g;
          });
      }
      p = bk[i][p];
    }
  };
  // ---- licks: short original phrases over a band. Same notation as the drills, plus r = rest, b = bend up two frets,
  // c = curl up a hair under one fret, v = vibrato. Letters can be combined. x*n = n grid steps
  // swing: the note between two beats comes late, so pairs go long, short
  const swing = (d) => {
    if (d.min !== 0.5) return d;
    const w = (b) => (Math.abs((b % 1) - 0.5) < 1e-6 ? b + 0.14 : b);
    d.ev = d.ev.map((e) => ({ ...e, b: w(e.b), d: w(e.b + e.d) - w(e.b) }));
    return d;
  };
  const phrase = (txt, grid) => {
    let dur = grid,
      min = grid;
    let b = 0,
      last = null,
      flip = false;
    const ev = [];
    for (const t of txt.trim().split(/\s+/)) {
      const m = t.match(/^(.*?)([hpsdubcvtm]*)(?:\*(\d+))?$/),
        len = dur * (+m[3] || 1);
      // %3 switches to triplets, %2 to eighths, %4 to sixteenths
      if (t[0] === "%") {
        dur = 1 / t[1];
        min = Math.min(min, dur);
        continue;
      }
      if (m[1] === "r") {
        b += len;
        last = null;
        continue;
      }
      const x = m[2],
        n = m[1].split("+").map((q) => {
          const a = q.match(/(\d)\/(\d+)\.(\d)/);
          return [NS - a[1], +a[2], +a[3]];
        }),
        k = Math.round((b % 1) / dur),
        up = dur < 1 && (Math.abs(dur - 1 / 3) < 0.01 ? (last && last.d < 0.4 ? !flip : k > 0) : k % 2 === 1);
      flip = up;
      const e = {
        b,
        d: len,
        n,
        st: x.includes("t") ? "T" : x.includes("h") ? "H" : x.includes("p") ? "P" : up ? "U" : "D",
        sl: x.includes("s"),
        bd: x.includes("b") ? 2 : x.includes("c") ? 0.7 : 0,
        vb: x.includes("v"),
      };
      if (x.includes("m")) e.pm = true;
      if (e.sl && last) e.from = last.n[0][1] - n[0][1];
      ev.push(e);
      last = e;
      b += len;
    }
    return { ev, len: Math.round(b), min };
  };
  const Q3 = 1 / 3;
  // [group, what it is about, [id, name, about, notes, grid, chords [root, kind, label], band, key, start, goal, tips]]
  const lk = {
    guitar: [
      [
        "Easy wins",
        "A handful of notes, plenty of space. These sound good on day one.",
        [
          [
            "lk-hook", "Three-note hook", "Three notes, said three times, with a small change at the end. That’s how most hooks work.",
            "3/5.1 3/7.3 2/5.1*3 r*3 3/5.1 3/7.3 2/5.1 3/7.3 3/5.1*2 r*2 3/5.1 3/7.3 2/5.1*3 r*3 2/5.1 3/7.3*3 r*4", 0.5,
            [[9, "m", "Am"], [5, "", "F"], [0, "", "C"], [7, "", "G"]], "rock", 9, 65, 100,
            ["The gaps are part of the tune. Let the band fill them.", "Once you know it, change the last note and see what happens."],
          ],
          [
            "lk-qa", "Question and answer", "The first bar asks, the second bar answers and comes home.",
            "1/5.1*2 2/8.4 2/5.1*3 r*6 1/5.1*2 2/8.4 2/5.1*2 3/7.3 4/7.3v*3 r*3 1/5.1*2 2/8.4 2/7.3*3 r*6 2/8.4*2 2/5.1 3/7.3*2 3/5.1 3/6.2h*3 r*3", Q3,
            [[9, "7", "A7"], [9, "7", "A7"], [2, "7", "D7"], [9, "7", "A7"]], "shuf", 9, 60, 105,
            ["Long, short, long, short. Let it swing like a walk with a limp.", "Play the question louder and the answer softer."],
          ],
          [
            "lk-slide", "Slide into it", "One slide makes five plain notes sound like singing.",
            "3/5.3 3/7.3s*3 2/5.1*2 r*2 2/8.4*2 2/5.1 3/7.3*3 r*2 3/5.3 3/7.3s*3 2/5.1*2 r*2 3/7.3 3/5.1v*5 r*2", 0.5,
            [[0, "", "C"], [7, "", "G"], [9, "m", "Am"], [5, "", "F"]], "ball", 0, 55, 85,
            ["Pick once, then slide with the same finger and keep pressing the whole way.", "The wavy line is vibrato: rock the finger gently so the note shimmers."],
          ],
          [
            "lk-lane", "Country lane", "Open strings and quick hammer-ons, bright and easygoing.",
            "4/0.0 4/2.2h 3/0.0 3/2.2h 2/0.0*2 r*2 1/0.0*2 2/3.3 2/0.0 3/0.0*2 r*2 2/3.3*2 2/0.0 3/2.2*3 r*2 3/2.2 3/0.0p 4/2.2 4/0.0p 3/0.0*4", 0.5,
            [[7, "", "G"], [0, "", "C"], [2, "", "D"], [7, "", "G"]], "rock", 7, 60, 105,
            ["Let the open strings ring over each other.", "Try it on the Acoustic sound."],
          ],
        ],
      ],
      [
        "Blues talk",
        "Bends, curls and swing. Play less than you think you need to.",
        [
          [
            "lk-bend", "Your first bend", "Push one string until the note climbs, then fall back down to home.",
            "3/7.3b*5 2/5.1 1/5.1*3 r*3 2/8.4*2 2/5.1 3/7.3*2 3/5.1 4/7.3v*6 3/7.3b*2 2/5.1 1/5.1*2 2/8.4 3/7.3*3 r*3 3/7.3b*3 2/5.1*3 1/5.1v*6", Q3,
            [[9, "7", "A7"], [9, "7", "A7"], [2, "7", "D7"], [9, "7", "A7"]], "shuf", 9, 55, 95,
            ["“Full” means push until it sounds like the note two frets higher. Play fret 9 first to hear the target.", "Put your index and middle finger behind the ring finger and push with all three.", "Turn your wrist like a doorknob. Don’t push with the finger alone."],
          ],
          [
            "lk-curl", "The curl", "A tiny bend on one note. It’s the most bluesy sound there is.",
            "4/7.3*2 3/5.1c*4 r*6 4/7.3*2 3/5.1c*3 4/7.3 4/5.1*2 4/7.3v*4 4/7.3*2 3/5.1c*2 4/7.3*2 r*6 3/7.3*2 3/5.1c 4/7.3*2 4/5.1 4/7.3v*6", Q3,
            [[9, "7", "A7"]], "shuf", 9, 55, 100,
            ["Pull the string down towards the floor, just a little. It shouldn’t reach the next fret.", "Then stop and let the band play. The silence is what makes it cool."],
          ],
          [
            "lk-majmin", "Sweet and sour", "Slip from the sad note to the happy one. Blues players live in that gap.",
            "3/5.1 3/6.2h*2 2/5.1*3 1/5.1*2 2/7.3 2/5.1*3 3/7.3*2 3/6.2 4/7.3v*3 r*6 3/5.1 3/7.3h*2 2/7.3*3 1/5.1*2 2/8.4 2/7.3*3 3/7.3*2 3/5.1 3/6.2h*3 4/7.3v*6", Q3,
            [[9, "7", "A7"], [9, "7", "A7"], [2, "7", "D7"], [9, "7", "A7"]], "shuf", 9, 55, 100,
            ["The hammer-on from fret 5 to 6 is the whole trick. Make it quick.", "It fits any 12-bar blues in A."],
          ],
          [
            "lk-sixths", "Sliding sixths", "Two notes at once, stepping down the neck. Old-school and always welcome.",
            "3/9.2+1/9.3*2 3/9.2+1/9.3 3/8.2+1/8.3*2 3/8.2+1/8.3 3/7.2+1/7.3*2 3/7.2+1/7.3 3/6.2+1/5.1*3 r*3 4/7.3*2 3/5.1 3/6.2h*3 r*3 3/11.2+1/10.1*2 3/11.2+1/10.1 3/9.2+1/8.1*2 3/9.2+1/8.1 3/11.2+1/10.1*3 r*3 3/9.2+1/9.3*2 3/9.2+1/9.3 3/8.2+1/8.3*2 3/7.2+1/7.3 3/6.2+1/5.1*6", Q3,
            [[9, "7", "A7"], [9, "7", "A7"], [2, "7", "D7"], [9, "7", "A7"]], "shuf", 9, 55, 100,
            ["Pluck the two strings with pick and middle finger, or mute the B string with the finger next to it.", "Keep the shape locked as you move down."],
          ],
          [
            "lk-tag", "The turnaround", "How a blues says “here we go again.” Falls down, then climbs back up to the last chord.",
            "1/5.1 2/8.4 2/5.1 3/8.4 3/7.3 3/5.1 4/7.3*3 r*3 5/5.1 5/6.2 5/7.3v*4 r*6 1/5.1*2 2/8.4 2/5.1*2 3/8.4 3/7.3*2 3/5.1 4/7.3*3 5/7.3 4/6.2 3/4.1 3/7.4 2/5.2*2 1/4.1v*3 r*3", Q3,
            [[9, "7", "A7"], [4, "7", "E7"]], "shuf", 9, 50, 90,
            ["Six even notes, then breathe.", "Use it in the last two bars of a 12-bar blues."],
          ],
        ],
      ],
      [
        "Sweet and soulful",
        "Chords and melody holding hands. Good for quiet songs.",
        [
          [
            "lk-double", "Sunday double stops", "Two strings at a time, following the chords like a backing singer.",
            "3/4.2+2/3.1*2 3/5.1+2/5.1 3/4.2+2/3.1*3 r*2 3/5.1+2/5.1*2 3/7.1+2/7.1 3/9.2+2/8.1*3 r*2 3/7.1+2/7.1*2 3/5.1+2/5.1 3/7.1+2/7.1*3 r*2 3/5.1+2/5.1*2 3/4.2+2/3.1*4 r*2", 0.5,
            [[7, "", "G"], [0, "", "C"], [2, "", "D"], [7, "", "G"]], "ball", 7, 55, 90,
            ["Press both notes before you pick.", "Only two shapes: flat across one fret, or one fret apart."],
          ],
          [
            "lk-lazy", "Lazy afternoon", "Four soft chords spelled out one note at a time, with a melody on top.",
            "2/5.1 1/5.1 1/8.4*2 1/5.1*2 r*2 2/5.1 2/8.4 1/7.3*2 2/8.4*2 r*2 3/7.3 2/6.2 1/5.1*2 2/6.2*2 r*2 3/5.1 2/5.1 2/8.4*2 1/7.3v*4", 0.5,
            [[5, "maj7", "Fmaj7"], [4, "m7", "Em7"], [2, "m7", "Dm7"], [0, "maj7", "Cmaj7"]], "ball", 0, 55, 90,
            ["Listen to the highest note of each bar. That’s the melody, so lean on it.", "Clean sound, light touch."],
          ],
          [
            "lk-follow", "Follow the chords", "Same hand position, but every bar lands on notes from the chord behind it. This is what makes solos sound clever.",
            "4/7.3 3/5.1 2/5.1 1/5.1 2/5.1*2 r*2 3/7.3 2/7.3 1/5.1 2/7.3*3 r*2 3/5.1 2/6.2 1/5.1 1/8.4*3 r*2 2/5.2 1/4.1 1/7.4*2 1/4.1*2 2/5.2*2", 0.5,
            [[9, "m", "Am"], [2, "", "D"], [5, "", "F"], [4, "7", "E7"]], "rock", 9, 55, 95,
            ["Stop on any bar and strum the chord. You’ll hear that the lick is the chord.", "The E7 bar pulls hard back to the start. Let it."],
          ],
        ],
      ],
      [
        "Rock",
        "Turn on Distorted and stand up.",
        [
          [
            "lk-low", "Basement riff", "A low, funky riff with a hole in the middle. The hole is the good part.",
            "6/0.0*3 6/0.0 r*2 5/0.0 5/2.2h 4/0.0*2 5/2.2*2 6/3.3*2 5/0.0*2 6/0.0*3 6/0.0 r*2 5/0.0 5/2.2h 4/0.0*2 4/2.3*2 r*4 6/0.0*3 6/0.0 r*2 5/0.0 5/2.2h 4/0.0*2 5/2.2*2 4/2.3*2 4/0.0*2 6/3.3*2 6/3.3 r 5/0.0*2 5/1.1 5/2.2h 4/0.0 5/2.2 5/0.0p 6/3.3 6/0.0*4", 0.25,
            [[4, "m7", "Em7"]], "funk", 4, 55, 95,
            ["Stop the strings dead in the gaps with the side of your picking hand.", "Tap your foot on the beat. Most of the notes fall between the taps."],
          ],
          [
            "lk-high", "Up on the twelfth", "Bend, answer, and end low. A complete little solo in four bars.",
            "3/14.3b*2 2/12.1 1/12.1*2 2/15.4 2/12.1*2 3/14.3b*2 2/12.1 1/12.1v*4 r 2/15.4*2 2/12.1 3/14.3*2 3/12.1 3/14.3*2 3/12.1 3/14.3h 3/12.1p 4/14.3v*5", 0.5,
            [[4, "m", "Em"], [0, "", "C"], [2, "", "D"], [4, "m", "Em"]], "rock", 4, 60, 110,
            ["Get to the top of the bend, then hold it there.", "The last note should last. Give it some vibrato."],
          ],
          [
            "lk-machine", "Round and round", "Three notes spinning over the beat, then one big bend to get out.",
            "1/8.4 1/5.1p 2/8.4 1/8.4 1/5.1p 2/8.4 1/8.4 1/5.1p 2/8.4 1/8.4 1/5.1p 2/8.4 1/8.4 1/5.1p 2/8.4 2/5.1*3 3/7.3bv*6 2/8.4 2/5.1p 3/7.3 2/8.4 2/5.1p 3/7.3 2/8.4 2/5.1p 3/7.3 2/8.4 2/5.1p 3/7.3 2/8.4 2/5.1p 3/7.3 3/5.1*3 4/7.3v*6", Q3,
            [[9, "m", "Am"], [0, "", "C"], [7, "", "G"], [9, "m", "Am"]], "rock", 9, 55, 110,
            ["Lay your index finger flat across both strings and leave it there.", "Repeating yourself is fine. The bend is the punchline."],
          ],
        ],
      ],
      [
        "Show off, tastefully",
        "Faster, but still a tune.",
        [
          [
            "lk-fall", "Waterfall", "Pull-offs tumble down the shape, then climb straight back up into a bend.",
            "1/8.4 1/5.1p 2/8.4 2/5.1p 3/7.3 3/5.1p 4/7.3 4/5.1p 4/7.3v*4 r*4 4/5.1 4/7.3h 3/5.1 3/7.3h 2/5.1 2/8.4h 1/5.1*2 3/7.3bv*8 1/8.4 1/5.1p 2/6.2 1/5.1 1/8.4 1/5.1p 2/6.2 1/5.1 1/8.4*2 1/5.1*2 2/6.2*4 2/8.4 2/5.1p 3/7.3 3/5.1p 3/7.3 2/5.1 2/8.4h 2/5.1p 3/7.3bv*8", 0.25,
            [[9, "m", "Am"], [0, "", "C"], [5, "", "F"], [7, "", "G"]], "rock", 9, 45, 85,
            ["Half of these notes aren’t picked, so your picking hand gets a rest.", "Learn the way down and the way up separately."],
          ],
          [
            "lk-spice", "Candlelight", "One unusual note turns a minor tune dramatic.",
            "1/5.1*2 1/8.4 1/7.3 1/5.1*2 2/5.1*2 1/4.1*2 1/7.4 1/5.2 1/4.1 2/6.3 2/5.2v*2 2/6.2*2 1/5.1 2/8.4 2/6.2*2 3/7.3*2 4/5.1 4/7.3h 3/5.1 2/5.1 1/5.1v*4", 0.5,
            [[9, "m", "Am"], [4, "7", "E7"], [2, "m", "Dm"], [9, "m", "Am"]], "ball", 9, 60, 110,
            ["The spicy note is fret 4 on the thinnest string. It only works over the E7, so enjoy it there.", "Shift your hand down one fret for the second bar."],
          ],
          [
            "lk-last", "The last word", "Wait, reach, hold, then walk home. An ending for any slow blues.",
            "1/5.1*2 2/8.4 2/7.3*3 r*6 2/8.4*2 2/5.1 3/6.2*3 r*6 r*3 3/7.3*2 2/5.1 2/8.3bv*6 1/5.1*2 2/8.4 2/5.1 3/7.3 3/5.1 3/6.2h*2 4/7.3v*4", Q3,
            [[2, "7", "D7"], [9, "7", "A7"], [9, "7", "A7"], [9, "7", "A7"]], "shuf", 9, 45, 85,
            ["Don’t rush the third bar. The wait makes the bend bigger.", "The bend should reach the same note as fret 5 on the thinnest string. Check it."],
          ],
        ],
      ],
      [
        "Jazz: chords",
        "Small grips and good rhythm. This is most of what a jazz guitarist does all night.",
        [
          ["jz-shells", "Shell chords", "Three notes a chord is all you need: the root and the two notes that give it its color. Two, five, one is the most common move in jazz.", "5/5.3+4/3.1+3/5.4*2 5/5.3+4/3.1+3/5.4*2 5/5.3+4/3.1+3/5.4*2 5/5.3+4/3.1+3/5.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/3.2+4/2.1+3/4.4*2 5/5.3+4/3.1+3/5.4*3 5/5.3+4/3.1+3/5.4 r*4 6/3.2+4/3.3+3/4.4*3 6/3.2+4/3.3+3/4.4 r*4 5/3.2+4/2.1+3/4.4*3 5/3.2+4/2.1+3/4.4 r*4 6/5.2+4/5.3+3/6.4*3 6/5.2+4/5.3+3/6.4 r*4", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"], [2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [9, "7", "A7"]], "swing", 0, 70, 140, ["Mute the string in the middle with the tip of the finger next to it.", "First four bars: four soft, short strums, like a snare drum with brushes. Then the Charleston: one long, one short, and wait.", "Watch how little your hand moves. Often only one note changes."]],
          ["jz-guide", "The two notes that matter", "Leave the root to the bass player. These two notes tell the whole story, and they slide into each other by a fret or two.", "4/3.1*2 3/5.3*2 4/3.1*4 4/3.1*2 3/4.2*2 4/3.1*4 4/2.1*2 3/4.3*2 4/2.1*4 4/5.1*2 3/6.2*2 4/5.1*4 4/3.1+3/5.3*3 4/3.1+3/5.3 r*4 4/3.1+3/4.2*3 4/3.1+3/4.2 r*4 4/2.1+3/4.3*3 4/2.1+3/4.3 r*4 4/5.1+3/6.2*3 4/5.1+3/6.2 r*4", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [9, "7", "A7"]], "swing", 0, 70, 140, ["Jazz players call these guide tones.", "From Dm7 to G7 only one note moves, by one fret. Listen for it.", "Aim solos at these notes and people will hear the chords even without a band."]],
          ["jz-top", "Chords on the thin strings", "Four strings, no root, bright and out of the bass player’s way.", "r*2 4/7.2+3/7.3+2/6.1+1/8.4*2 r*2 4/7.2+3/7.3+2/6.1+1/8.4*2 r*2 4/5.1+3/7.3+2/6.2+1/7.4*2 r*2 4/5.1+3/7.3+2/6.2+1/7.4*2 r*2 4/5.1+3/5.1+2/5.1+1/7.3*2 r*2 4/5.1+3/5.1+2/5.1+1/7.3*2 r*2 4/5.1+3/6.2+2/5.1+1/5.1*2 r*2 4/5.1+3/6.2+2/5.1+1/5.1*2 4/7.2+3/7.3+2/6.1+1/8.4*3 4/7.2+3/7.3+2/6.1+1/8.4 r*4 4/5.1+3/7.3+2/6.2+1/7.4*3 4/5.1+3/7.3+2/6.2+1/7.4 r*4 4/5.1+3/5.1+2/5.1+1/7.3*3 4/5.1+3/5.1+2/5.1+1/7.3 r*4 4/5.1+3/6.2+2/5.1+1/5.1*3 4/5.1+3/6.2+2/5.1+1/5.1 r*4", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [9, "7", "A7"]], "swing", 0, 60, 130, ["The first four bars land on beats 2 and 4, together with the hi-hat.", "Pluck with pick and fingers, or all fingers, so the four notes sound at once.", "The top note makes a little melody. Bring it out."]],
          ["jz-bluescomp", "Comp through a jazz blues", "Twelve bars in G with a few extra chords slipped in. Learn this and you can join almost any jam session.", "6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 5/3.2+4/2.1+3/3.3*2 5/3.2+4/2.1+3/3.3*2 5/3.2+4/2.1+3/3.3*2 5/3.2+4/2.1+3/3.3*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 5/5.3+4/3.1+3/5.4*2 5/5.3+4/3.1+3/5.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 5/3.2+4/2.1+3/3.3*2 5/3.2+4/2.1+3/3.3*2 5/3.2+4/2.1+3/3.3*2 5/3.2+4/2.1+3/3.3*2 5/4.2+4/5.3+3/3.1*2 5/4.2+4/5.3+3/3.1*2 5/4.2+4/5.3+3/3.1*2 5/4.2+4/5.3+3/3.1*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 5/7.2+4/6.1+3/7.3*2 5/7.2+4/6.1+3/7.3*2 5/7.2+4/6.1+3/7.3*2 5/7.2+4/6.1+3/7.3*2 6/5.2+4/5.3+3/5.4*2 6/5.2+4/5.3+3/5.4*2 6/5.2+4/5.3+3/5.4*2 6/5.2+4/5.3+3/5.4*2 5/5.2+4/4.1+3/5.3*2 5/5.2+4/4.1+3/5.3*2 5/5.2+4/4.1+3/5.3*2 5/5.2+4/4.1+3/5.3*2 6/3.2+4/3.3+3/4.4*2 6/3.2+4/3.3+3/4.4*2 5/7.2+4/6.1+3/7.3*2 5/7.2+4/6.1+3/7.3*2 6/5.2+4/5.3+3/5.4*2 6/5.2+4/5.3+3/5.4*2 5/5.2+4/4.1+3/5.3*2 5/5.2+4/4.1+3/5.3*2", 0.5, [[7, "7", "G7"], [7, "7", "G7"], [0, "7", "C7"], [0, "7", "C7"], [7, "7", "G7"], [7, "7", "G7"], [2, "m7", "Dm7"], [7, "7", "G7"], [0, "7", "C7"], [0, "7", "C7"], [1, "dim7", "C♯dim7"], [1, "dim7", "C♯dim7"], [7, "7", "G7"], [7, "7", "G7"], [4, "7", "E7"], [4, "7", "E7"], [9, "m7", "Am7"], [9, "m7", "Am7"], [2, "7", "D7"], [2, "7", "D7"], [7, "7", "G7"], [4, "7", "E7"], [9, "m7", "Am7"], [2, "7", "D7"]], "swing", 7, 70, 150, ["Four even strums a bar, light and short. Your job is to be a drum with chords.", "Bars 4, 11 and 12 change twice. Everything else is one chord a bar.", "Loop bars 9 to 12 first. That’s the tricky corner."], 2],
          ["jz-minor", "Two, five, one in minor", "The darker version. The five chord has a sting in it.", "5/2.1+4/3.3+3/2.2+2/3.4*2 5/2.1+4/3.3+3/2.2+2/3.4*2 5/2.1+4/3.3+3/2.2+2/3.4*2 5/2.1+4/3.3+3/2.2+2/3.4*2 6/0.0+4/2.2+3/1.1+2/3.4+1/1.1*2 6/0.0+4/2.2+3/1.1+2/3.4+1/1.1*2 6/0.0+4/2.2+3/1.1+2/3.4+1/1.1*2 6/0.0+4/2.2+3/1.1+2/3.4+1/1.1*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*2 5/2.1+4/3.3+3/2.2+2/3.4*3 5/2.1+4/3.3+3/2.2+2/3.4 r*4 6/0.0+4/2.2+3/1.1+2/3.4+1/1.1*3 6/0.0+4/2.2+3/1.1+2/3.4+1/1.1 r*4 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*3 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4 r*4 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4*3 5/0.0+4/2.2+3/2.3+2/1.1+1/2.4 r*4", 0.5, [[11, "m7♭5", "Bm7♭5"], [4, "7♭9", "E7♭9"], [9, "m6", "Am6"], [9, "m6", "Am6"]], "swing", 9, 60, 130, ["The first chord is called half-diminished. It sounds unfinished, and it is.", "Let the last chord ring a little longer than the others."]],
          ["jz-bossa", "Beach chair", "Rich chords and a rhythm that never quite sits down. Thumb on the low note, fingers on the rest.", "5/5.2+4/3.1+3/5.3+2/5.4*3 4/3.1+3/5.3+2/5.4*2 4/3.1+3/5.3+2/5.4 5/5.2*2 6/3.1+4/3.2+3/4.3+2/5.4*3 4/3.2+3/4.3+2/5.4*2 4/3.2+3/4.3+2/5.4 6/3.1*2 5/3.2+4/2.1+3/4.4+2/3.3*3 4/2.1+3/4.4+2/3.3*2 4/2.1+3/4.4+2/3.3 5/3.2*2 6/5.1+4/5.2+3/6.3+2/6.4*3 4/5.2+3/6.3+2/6.4*2 4/5.2+3/6.3+2/6.4 6/5.1*2", 0.5, [[2, "m9", "Dm9"], [7, "13", "G13"], [0, "maj9", "Cmaj9"], [9, "7♯5", "A7♯5"]], "bossa", 0, 70, 140, ["Play it with your fingers and no pick.", "Your thumb keeps time. The fingers land in between.", "Straight, not swung. Think of small waves."]],
        ],
      ],
      [
        "Jazz: lines",
        "Single notes that spell the chords, and a few ways to slip in between them.",
        [
          ["jz-spell", "Spell it out", "Every note comes from the chord behind it. The first thing to learn, and never out of date.", "5/5.1 5/8.4 4/7.3 3/5.1 3/7.3 3/5.1 4/7.3 5/8.4 4/5.2 3/4.1 3/7.4 2/6.3 2/5.2 3/7.4 3/4.1 4/5.2 3/5.1 2/5.1 2/8.4 1/7.3 2/8.4 2/5.1 3/5.1 3/4.1 3/5.2*6 r*2", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"]], "swing", 0, 60, 130, ["Pairs go long, short. The band shows you how much.", "Say the chord name as you land on each bar."]],
          ["jz-third", "Start on the third", "Same chords, but each phrase starts one step inside. It sounds smoother straight away.", "5/8.4 4/7.3 3/5.1 2/5.1 3/7.3 3/5.1 4/7.3 3/5.2 3/4.1 3/7.4 2/6.3 1/5.2 2/8.4 2/6.2 2/5.1 3/7.3 2/5.1*3 2/8.4 1/7.3*4 1/8.4 1/7.3 2/8.4 2/5.1 3/5.1*4", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"]], "swing", 0, 60, 130, ["The bass has the root covered, so you don’t need it.", "Notice how the last note of each bar leads by a step into the next."]],
          ["jz-circle", "Circle the note", "Play a note above, a note below, then the one you meant. That’s half the secret of sounding like jazz.", "3/7.3*2 2/8.4 2/5.1 2/6.2*2 3/5.3 3/3.1 3/4.2*2 2/5.3 3/6.4 3/7.4*2 2/6.3 2/4.1 2/5.2*2 1/5.1 2/7.3 2/8.4*2 1/10.4 1/7.1 1/8.2*6 r*2", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"]], "swing", 0, 50, 115, ["The notes on the beat are the real ones. The two before each are just dressing.", "Lean on the target, and throw the others away.", "Once it’s easy, circle any note of any chord you know."]],
          ["jz-extra", "The extra note", "Slip one extra note into the scale and all the good notes fall on the beat by themselves.", "5/5.1 5/7.3 5/8.4 4/5.1 4/7.3 3/4.1 3/5.2 3/6.3 3/7.4 3/5.2 3/4.1 4/7.4 4/5.2 4/4.1 4/3.1 5/5.3 4/2.1 4/5.4 3/4.3 2/3.2 3/4.3 4/5.4 4/2.1 4/5.4 3/5.4*6 r*2", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"]], "swing", 0, 55, 130, ["This is a bebop scale. The extra note is F♯, on the way down over G7.", "Up the hill in bar 1, down the hill in bar 2."]],
          ["jz-spice", "Spice the five", "Bend the rules over the G7, with notes that shouldn’t fit, then resolve like nothing happened.", "3/7.3 2/6.2 1/5.1 1/8.4 1/7.3 1/5.1 2/8.4 2/6.2 1/4.1 1/6.3 1/7.4 1/6.3 1/4.1 2/6.3 2/4.1 3/6.3 3/5.1 2/5.1 2/8.4 1/7.3 1/5.1*4 2/8.4 2/5.1 3/5.1*4 r*2", 0.5, [[2, "m7", "Dm7"], [7, "7♯5", "G7alt"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"]], "swing", 0, 50, 120, ["Tension only works if you let it go. Land bar 3 with confidence.", "The wrong notes are a scale of their own. It’s the altered scale, and it’s in the Scales tab."]],
          ["jz-shade", "In the shade", "A line through the minor two, five, one. Smoky, and very satisfying to land.", "3/4.1 3/7.4 2/6.3 1/5.2 1/8.4 1/7.4 1/5.2 2/6.3 1/4.1 2/6.3 3/7.4 3/4.1 4/6.3 4/7.4 3/4.1 3/7.4 3/5.2*2 2/5.2 2/7.4 1/5.2*4 2/7.4 2/5.2 3/5.2 3/4.1 4/7.4v*4", 0.5, [[11, "m7♭5", "Bm7♭5"], [4, "7♭9", "E7♭9"], [9, "m6", "Am6"], [9, "m6", "Am6"]], "swing", 9, 50, 120, ["Bar 2 is a diminished shape: every note is three frets from the next.", "The F♯ at the end is what makes it sound like a film."]],
          ["jz-octaves", "Two at a time", "The same note low and high, played together. Warm, round, and it cuts through a band.", "5/5.1+3/7.4*2 5/8.1+3/10.4 5/7.1+3/9.4 5/5.1+3/7.4*4 5/10.1+3/12.4*2 5/8.1+3/10.4 5/7.1+3/9.4 5/5.1+3/7.4*4 5/3.1+3/5.4*2 5/5.1+3/7.4 5/7.1+3/9.4 5/7.1+3/9.4*4 5/10.1+3/12.4*2 5/7.1+3/9.4 5/5.1+3/7.4 5/3.1+3/5.4*4", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [0, "maj7", "Cmaj7"]], "swing", 0, 55, 120, ["Lay the index finger flat enough to silence the string in between.", "Try the side of your thumb instead of a pick.", "Lock your hand in the shape and move the whole arm."]],
        ],
      ],
      [
        "Jazz: small tunes",
        "Whole little pieces. Play one of these and nobody asks what you’re practicing.",
        [
          ["jz-corner", "Corner table", "A twelve-bar tune in G. One small idea that keeps changing its mind.", "r 2/3.1 3/3.1 3/4.2h 4/5.3*2 r*2 r 2/5.3 2/3.1 3/5.3 3/3.1*2 r*2 r 2/3.1 3/3.1 3/4.2h 4/5.3*2 r*2 r 2/3.1 2/6.4 2/3.1 3/4.2*2 r*2 r 2/5.3 2/3.1 3/5.3 3/3.1*2 r*2 r 2/5.4 2/2.1 3/3.2 4/5.4*2 r*2 r 2/3.1 3/3.1 3/4.2h 4/5.3*2 r*2 r 2/5.4 2/3.2 3/4.3 4/6.4*2 r*2 4/7.4 3/5.2 2/5.2 1/3.1 2/5.3*2 r*2 1/2.1 2/3.2 3/5.4 3/2.1 3/5.4*2 r*2 r 2/3.1 3/3.1 3/4.2h 4/5.3*4 r*4 3/2.1 3/5.4 1/2.1*2", 0.5, [[7, "7", "G7"], [0, "7", "C7"], [7, "7", "G7"], [7, "7", "G7"], [0, "7", "C7"], [1, "dim7", "C♯dim7"], [7, "7", "G7"], [4, "7", "E7"], [9, "m7", "Am7"], [2, "7", "D7"], [7, "7", "G7"], [2, "7", "D7"]], "swing", 7, 80, 150, ["Most phrases start just after the beat. Breathe in on beat 1.", "Turn on “take turns” and make up your own answers in the second round."]],
          ["jz-twoam", "Two in the morning", "Chords and tune together, on one guitar. Slow it right down and let it ring.", "5/3.1+4/5.3+3/4.2+2/5.4*3 1/3.1 2/5.4*2 2/3.1*2 6/5.1+4/5.1+3/5.1+2/5.1*3 2/8.4 2/5.1*2 3/5.1*2 5/5.1+4/7.3+3/5.1+2/6.2*3 1/5.1 2/6.2*2 2/5.1*2 6/3.1+4/3.2+3/4.3+2/5.4*4 2/3.1*2 3/4.2*2 5/3.1+4/5.3+3/4.2+2/5.4*3 1/3.1 2/8.4*2 2/5.2*2 5/5.1+4/7.3+3/5.1+2/6.2*3 1/8.4 1/5.1*2 2/6.2*2 6/3.1+4/3.2+3/4.3+2/5.4*2 2/3.1*2 3/4.2*2 3/7.4*2 5/3.2+4/2.1+3/4.4+2/3.3*8", 0.5, [[0, "maj7", "Cmaj7"], [9, "m7", "Am7"], [2, "m7", "Dm7"], [7, "13", "G13"], [0, "maj7", "Cmaj7"], [2, "m7", "Dm7"], [7, "13", "G13"], [0, "maj9", "Cmaj9"]], "ball", 0, 45, 80, ["The tune is always the highest note. Play it a little louder than the rest.", "Hold every chord shape as long as you can while the melody moves.", "Turn the click off and let it breathe once you know it."]],
          ["jz-umbrella", "Paper umbrella", "A bossa tune over chords that keep falling, one into the next, until they reach home.", "1/8.4*3 1/7.3 1/5.1*4 r*2 1/5.1 1/7.3 1/8.4*2 2/7.3*2 1/7.4*3 1/5.1 2/7.3*4 r*2 2/8.4 1/5.1 1/7.3*2 2/5.1*2 1/5.1*3 2/8.4 2/5.1*4 r*2 2/7.3 1/5.1 2/7.3*2 2/4.1*2 2/8.4*3 2/7.3 2/5.1*4 r*2 3/4.1 3/7.4 2/5.2*4", 0.5, [[9, "m7", "Am7"], [2, "7", "D7"], [7, "maj7", "Gmaj7"], [0, "maj7", "Cmaj7"], [6, "m7♭5", "F♯m7♭5"], [11, "7", "B7"], [4, "m7", "Em7"], [4, "m7", "Em7"]], "bossa", 4, 70, 140, ["Sing it. If you can sing it you can phrase it.", "Every other bar starts with a rest. Leave it empty."]],
        ],
      ],
      [
        "Beyond",
        "For when the rest feels comfortable. Slow is the only way in.",
        [
          ["ad-hybrid", "Pick and fingers", "The pick takes the low string, your middle and ring finger pluck the rest. It rolls like a banjo.", "5/3.3 3/0.0 2/1.1 3/0.0 4/2.2 3/0.0 1/0.0 2/1.1 5/3.3 3/0.0 2/1.1 3/0.0 4/2.2 3/0.0 1/0.0 2/1.1 6/3.3 3/0.0 2/0.0 3/0.0 4/0.0 3/0.0 1/3.4 2/0.0 6/3.3 3/0.0 2/0.0 3/0.0 4/0.0 3/0.0 1/3.4 2/0.0 5/0.0 3/2.3 2/1.1 3/2.3 4/2.2 3/2.3 1/0.0 2/1.1 5/0.0 3/2.3 2/1.1 3/2.3 4/2.2 3/2.3 1/0.0 2/1.1 4/3.3 3/2.2 2/1.1 3/2.2 4/3.3 3/2.2 1/1.1 2/1.1 4/3.3 3/2.2 2/1.1 3/2.2 4/3.3 3/2.2 1/1.1 2/1.1", 0.25, [[0, "", "C"], [7, "", "G"], [9, "m", "Am"], [5, "", "F"]], "ball", 0, 45, 95, ["Pick on the three thickest strings, fingers on the three thinnest.", "Hold the whole chord and let everything ring."]],
          ["ad-thumb", "Thumb and tune", "Your thumb walks the low strings while your fingers play a melody on top. Two players in one hand.", "5/3.3+2/1.1 3/0.0 4/2.2 2/1.1 5/3.3 1/0.0 4/2.2 2/1.1 6/3.3+1/3.4 3/0.0 4/0.0 2/0.0 6/3.3 1/3.4 4/0.0 2/0.0 5/0.0+1/0.0 3/2.3 4/2.2 2/1.1 5/0.0 1/0.0 4/2.2 2/1.1 4/3.3+1/1.1 3/2.2 4/3.3 2/1.1 4/3.3 1/1.1 3/2.2 2/1.1", 0.5, [[0, "", "C"], [7, "", "G"], [9, "m", "Am"], [5, "", "F"]], "ball", 0, 60, 120, ["Practice the thumb alone until it runs without you.", "Lovely on the Acoustic sound."]],
          ["ad-skip", "Leap the gap", "Chord notes on the first and third strings, with a hole in between. Wide, glassy, dramatic.", "3/5.1 3/9.4h 1/5.1 1/8.4h 1/5.1p 3/9.4 3/5.1 3/9.4h 1/5.1 1/8.4h 1/5.1p 3/9.4 3/5.1 3/10.4h 1/5.1 1/8.4h 1/5.1p 3/10.4 3/5.1 3/10.4h 1/5.1 1/8.4h 1/5.1p 3/10.4 3/7.1 3/12.4h 1/7.1 1/10.4h 1/7.1p 3/12.4 3/7.1 3/12.4h 1/7.1 1/10.4h 1/7.1p r 3/4.1 3/9.4h 1/4.1 1/7.4h 1/4.1p 3/9.4 3/4.1 3/9.4h 1/4.1 1/7.4h 1/4.1p 3/9.4", 0.3333333333333333, [[9, "m", "Am"], [5, "", "F"], [7, "", "G"], [4, "", "E"]], "rock", 9, 45, 105, ["Mute the B string with the underside of your index finger.", "The stretch is real. If it pulls, slide your thumb lower behind the neck, or stop."]],
          ["ad-tap", "Both hands on the neck", "T means tap: hammer that note with a finger of your picking hand, then flick it off. Three notes, one string, no pick.", "1/12.2t 1/5.1p 1/8.4h 1/12.2t 1/5.1p 1/8.4h 1/12.2t 1/5.1p 1/8.4h 1/12.2t 1/5.1p 1/8.4h 1/13.2t 1/5.1p 1/8.4h 1/13.2t 1/5.1p 1/8.4h 1/13.2t 1/5.1p 1/8.4h 1/13.2t 1/5.1p 1/8.4h 1/15.2t 1/7.1p 1/10.4h 1/15.2t 1/7.1p 1/10.4h 1/15.2t 1/7.1p 1/10.4h 1/15.2t 1/7.1p 1/10.4h 1/12.2t 1/4.1p 1/7.4h 1/12.2t 1/4.1p 1/7.4h 1/12.2t 1/4.1p 1/7.4h 1/12.2t 1/4.1p 1/7.4h", 0.3333333333333333, [[9, "m", "Am"], [5, "", "F"], [7, "", "G"], [4, "", "E"]], "rock", 9, 50, 130, ["Tap with your middle finger and keep the pick tucked in your hand.", "Flick the tapping finger slightly sideways as it leaves, so the next note speaks.", "Use Distorted, and rest your palm on the strings you aren’t playing."]],
          ["ad-odd", "Fives and sevens", "Groups of five, then groups of seven, over a steady four. The accents drift, and it all lands together at the end.", "1/8.4 1/5.1p 2/8.4 2/5.1p 3/7.3 2/8.4 2/5.1p 3/7.3 3/5.1p 4/7.3 3/7.3 3/5.1p 4/7.3 4/5.1p 5/7.3 4/5.1 4/7.3h 3/5.1 3/7.3h 2/5.1 3/5.1 3/7.3h 2/5.1 2/8.4h 1/5.1 2/5.1 2/8.4h 1/5.1 1/8.4h 1/5.1p 2/8.4 2/5.1p 1/5.1 1/8.4h 1/5.1p 2/8.4 2/5.1p 3/7.3 2/5.1 1/5.1 1/8.4h 1/5.1p 2/8.4 2/5.1p 3/7.3 2/5.1 1/5.1 1/8.4h 1/5.1p 2/8.4 2/5.1p 3/7.3 2/5.1 1/5.1 1/8.4h 1/5.1p 2/8.4 2/5.1p 3/7.3 2/5.1 3/5.1v*4", 0.25, [[9, "m7", "Am7"], [9, "m7", "Am7"], [9, "m7", "Am7"], [9, "m7", "Am7"]], "funk", 9, 45, 95, ["Accent the first note of every group and tap your foot on the beat. They’ll disagree. That’s the point.", "Say “hip-po-pot-a-mus” for the fives."]],
        ],
      ],
    ],
    bass: [
      [
        "Grooves that sit",
        "Lines you could play all night, and people would dance.",
        [
          [
            "lk-b-space", "Leave a gap", "Two notes, a breath, two notes to the next chord.",
            "4/5.1*3 4/5.1 r*2 3/5.1 3/7.3 3/8.4*3 3/8.4 r*2 3/7.3 3/5.1 4/8.4*3 4/8.4 r*2 3/5.1 3/7.3 2/5.1*3 2/5.1 r*2 3/7.3 3/5.1", 0.5,
            [[9, "m", "Am"], [5, "", "F"], [0, "", "C"], [7, "", "G"]], "rock", 9, 70, 115,
            ["Stop the note on purpose. Silence is half of a groove.", "The last two notes of each bar point at the next chord."],
          ],
          [
            "lk-b-fifths", "Slow dance", "Root, fifth, octave, with a small walk back to the top.",
            "4/8.1*2 3/10.3 2/10.4*3 r*2 4/3.1*2 3/5.3 2/5.4*3 r*2 4/5.1*2 3/7.3 2/7.4*3 r*2 4/1.1*2 3/3.3 2/3.4*3 3/2.2 3/3.3", 0.5,
            [[0, "", "C"], [7, "", "G"], [9, "m", "Am"], [5, "", "F"]], "ball", 0, 60, 95,
            ["One shape, four places.", "Let the high note sing before you move."],
          ],
          [
            "lk-b-walk", "Walk with a wink", "A blues walk that skips just before each chord change.",
            "4/5.2*3 3/4.1*3 3/7.4*3 2/4.1*2 2/5.2 3/5.2*3 2/4.1*3 2/7.4*3 1/4.1*2 1/5.2 2/7.4*3 2/5.2*3 2/4.1*3 3/7.4*3 3/7.4*3 3/6.3*3 3/5.2*3 3/4.1*3", Q3,
            [[9, "7", "A7"], [2, "7", "D7"], [9, "7", "A7"], [4, "7", "E7"]], "shuf", 9, 65, 125,
            ["Steady on the beat, lazy on the skip.", "Your index finger stays at fret 4 the whole time."],
          ],
        ],
      ],
      [
        "Hooks and fills",
        "For when it’s your turn. Then get back to the groove.",
        [
          [
            "lk-b-hook", "Hammered hook", "Open strings and two hammer-ons. Heavy without being hard.",
            "4/0.0*2 4/0.0 4/3.2 3/0.0 3/2.1h 3/0.0p 4/3.2 4/0.0*2 r*2 2/0.0 2/2.1h*3 4/3.2*2 4/3.2 4/3.2 3/0.0 3/2.1h 3/0.0p 4/3.2 4/0.0 4/0.0 r 2/2.1 2/0.0 3/2.1 4/3.2 4/0.0", 0.5,
            [[4, "m", "Em"]], "rock", 4, 65, 115,
            ["Mute the open strings with your palm in the gap.", "Dig in on the first note of each bar."],
          ],
          [
            "lk-b-bounce", "Octave bounce", "Low note, high note, and a cheeky answer.",
            "3/5.1*2 r*2 1/7.4 r 3/5.1*2 r*2 2/5.1 2/7.3 1/5.1*2 2/7.3*2 3/5.1*2 r*2 1/7.4 r 3/5.1*2 r*8 3/5.1*2 r*2 1/7.4 r 3/5.1*2 r*2 3/8.4 3/5.1 4/8.4*2 3/5.1*2 3/5.1*2 r*2 1/7.4 1/5.1 2/7.3 2/5.1 3/8.4 3/5.1 4/8.4 3/5.1 r*4", 0.25,
            [[2, "m7", "Dm7"]], "funk", 2, 55, 95,
            ["Keep the high notes short, like a tap on the shoulder.", "Half a bar of nothing is allowed. It’s funk."],
          ],
          [
            "lk-b-fill", "Tumble home", "One bar of groove, one quick run down to the root.",
            "4/5.1*4 4/5.1*2 r*2 4/5.1*4 3/7.3*2 3/5.1*2 1/7.3 1/5.1p 2/7.3 2/5.1p 3/7.3 3/5.1p 4/8.4 4/5.1p*5 r*4 4/5.1*4 4/5.1*2 r*2 4/5.1*2 4/8.4*2 3/5.1*2 3/7.3*2 1/5.1 1/7.3h 1/5.1p 2/7.3 2/5.1 2/7.3h 2/5.1p 3/7.3 3/5.1 3/7.3h 3/5.1p 4/8.4 4/5.1*4", 0.25,
            [[9, "m", "Am"]], "rock", 9, 50, 90,
            ["Land on the low A exactly on time. If the run makes you late, slow down.", "Pull-offs do half the work."],
          ],
        ],
      ],
      [
        "Jazz",
        "The bass player runs a jazz band. Here’s how.",
        [
          ["jz-b-two", "Two to the bar", "Root, then fifth, long and warm. How most tunes begin.", "3/5.1*4 2/7.3*4 4/3.1*4 3/5.3*4 3/3.1*4 2/5.3*4 4/5.1*4 3/7.3*4 3/5.1*4 2/7.3*4 4/3.1*4 3/5.3*3 3/4.2 3/3.1*4 2/5.3*4 4/5.1*4 4/5.1*2 3/4.1*2", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [9, "7", "A7"]], "swing", 0, 80, 150, ["Hold each note right up to the next one.", "The second time round, a few small notes point the way."]],
          ["jz-b-walk", "Walk the two, five, one", "One note a beat. Beat 1 says the chord, beat 4 leans into the next.", "3/5.1*2 3/8.4*2 2/7.3*2 2/6.2*2 2/5.2*2 1/4.1*2 1/7.4*2 1/6.3*2 1/5.2*2 1/4.1*2 2/7.4*2 2/5.2*2 2/7.4*2 2/5.2*2 3/7.4*2 3/6.3*2 3/5.1*2 3/7.3*2 3/8.4*2 2/4.1*2 2/5.4*2 2/3.1*2 3/5.3*2 3/4.2*2 3/3.2*2 2/2.1*2 2/5.4*2 2/6.4*2 2/7.4*2 2/5.2*2 3/7.4*2 3/4.1*2", 0.5, [[2, "m7", "Dm7"], [7, "7", "G7"], [0, "maj7", "Cmaj7"], [9, "7", "A7"]], "swing", 0, 70, 160, ["The last note of most bars is one fret away from the next root. That’s the whole trick.", "Even and connected. No gaps between notes."]],
          ["jz-b-blues", "Walk a jazz blues", "Twelve bars in G with the jazz chords. Learn one good line, then start changing it.", "4/3.1*2 3/2.1*2 3/5.4*2 3/4.3*2 3/3.2*2 2/2.1*2 2/5.4*2 2/4.3*2 2/5.4*2 2/3.2*2 3/5.4*2 3/2.1*2 4/3.2*2 4/5.4*2 3/1.1*2 3/2.1*2 3/3.2*2 2/2.1*2 2/5.4*2 2/2.1*2 3/4.3*2 2/2.1*2 2/5.4*2 3/4.3*2 3/5.4*2 3/2.1*2 4/3.2*2 4/1.1*2 4/0.0*2 4/4.4*2 3/2.1*2 3/1.1*2 3/0.0*2 3/3.3*2 2/2.2*2 2/1.1*2 2/0.0*2 3/3.3*2 3/0.0*2 4/4.3*2 4/3.2*2 3/2.1*2 3/5.4*2 3/2.1*2 3/5.3*2 3/3.1*2 3/0.0*2 4/4.2*2", 0.5, [[7, "7", "G7"], [0, "7", "C7"], [7, "7", "G7"], [7, "7", "G7"], [0, "7", "C7"], [1, "dim7", "C♯dim7"], [7, "7", "G7"], [4, "7", "E7"], [9, "m7", "Am7"], [2, "7", "D7"], [7, "7", "G7"], [2, "7", "D7"]], "swing", 7, 80, 170, ["Learn it four bars at a time. Open Options and loop just those bars.", "Change one note a day. In a month it’s yours."]],
          ["jz-b-bossa", "Bossa pulse", "Long, short, long, short. Two notes a chord, and a whole beach.", "3/5.1*3 2/7.3 2/7.3*3 3/5.1 4/3.1*3 3/5.3 3/5.3*3 4/3.1 3/3.1*3 2/5.3 2/5.3*3 3/3.1 4/5.1*3 3/8.4 3/8.4*3 4/5.1", 0.5, [[2, "m9", "Dm9"], [7, "13", "G13"], [0, "maj9", "Cmaj9"], [9, "7♯5", "A7♯5"]], "bossa", 0, 70, 145, ["Straight, not swung, and never loud.", "The short notes are pickups. Let them lead into the long ones."]],
        ],
      ],
    ],
  };
  let KL = [],
    KG = [];
  const licks = () => {
    tuneFor({ ton: true });
    const sh = pc(OP[0] - STD[NS][0]);
    const more = moreLicks[S.o.inst];
    KG = lk[S.o.inst].map(([g, about]) => [g, about]);
    KL = lk[S.o.inst].flatMap(([g, , a], gi) =>
      [...a, ...(more[g] || more[gi] || [])].map(([id, name, desc, txt, dur, ch, sty, k, start, goal, tips, cb = 4]) => ({
        id,
        name,
        desc,
        ...(sty === "swing" ? swing : (x) => x)(phrase(txt, dur)),
        start,
        goal,
        tips,
        sub: `Lick: ${g.toLowerCase().replace(":", ",")}`,
        gi,
        lick: true,
        mu: true,
        ton: true,
        sty,
        sync: true,
        root: pc(k + sh),
        prog: { cb, c: ch.map(([r, q, t]) => ({ r: pc(r + sh), q, t })) },
      })),
    );
  };
  // ---- whole songs (songs.js). One part is yours, the others are played for you
  const SQ = (t) => {
    const [t0, k] = t.split("="),
      m = t0.match(/^([A-G][♯♭]?)(.*)$/);
    return { r: CR.indexOf(m[1]), q: k ?? m[2], t: t0 };
  };
  const strings = (n, f) => {
    const was = NS;
    NS = n;
    try {
      return f();
    } finally {
      NS = was;
    }
  };
  const songDrill = (id, part) => {
    const s = SONGS.find((x) => x.id === id) || SONGS[0],
      me = isB() ? "b" : part || S.sg.part;
    tuneFor({ ton: true });
    const sh = OP[0] - STD[NS][0],
      parse = (w, ns) =>
        strings(ns, () => {
          const once = {},
            ev = [];
          let b = 0,
            min = s.grid;
          for (const [, k] of s.order) {
            const p = (once[k] ??= phrase(s.parts[k][w], s.grid));
            p.ev.forEach((e) => ev.push({ ...e, b: e.b + b }));
            min = Math.min(min, p.min);
            b += s.parts[k].ch.split(" ").length * 4;
          }
          return { ev, len: b, min };
        }),
      mineP = parse(me, me === "b" ? NS : 6),
      secs = [],
      c = [];
    for (const [name, k] of s.order) {
      const ch = s.parts[k].ch.split(" ").map(SQ);
      secs.push({ b: c.length * 4, len: ch.length * 4, name, k, sty: s.parts[k].sty });
      ch.forEach((x) => c.push({ ...x, r: pc(x.r + sh) }));
    }
    // the parts someone else plays, as pitches
    const others = ["r", "l", "b"]
      .filter((w) => w !== me)
      .flatMap((w) => {
        const ns = w === "b" ? 4 : 6;
        return parse(w, ns).ev.map((e) => ({ b: e.b, d: e.d, e, w, v: w === "b" ? "bass" : s.voice[w], m: e.n.map(([x, f]) => STD[ns][x] + f + sh) }));
      });
    const shapes = Object.fromEntries(
      Object.entries(s.shapes).map(([t, x]) => [t, x.split("+").map((n) => n.match(/(\d)\/(\d+)\.(\d)/).slice(1).map(Number)).map(([a, f, g]) => [6 - a, f, g])]),
    );
    // a section with no name of its own belongs to the one before it
    const names_ = secs.filter((x) => x.name).map((x, i, L_) => ({ ...x, len: (L_[i + 1]?.b ?? c.length * 4) - x.b }));
    return {
      id: `sg-${s.id}-${me}`,
      name: s.name,
      desc: s.about,
      sub: `Song: ${s.level.toLowerCase()}`,
      ...mineP,
      lab: names_.map((x) => [x.b, x.name]),
      start: s.bpm,
      goal: s.bpm,
      tips: s.tips[me],
      mu: true,
      ton: true,
      sync: true,
      root: pc(s.key + sh),
      sty: "rock",
      voice: s.voice[me],
      prog: { cb: 4, c },
      song: { id: s.id, me, secs, names: names_, others, shapes, at: (g) => secs.findLast((x) => x.b <= g) || secs[0] },
    };
  };
  // is the whole song selected, or only a part of it?
  const whole = () => sec[0] === 1 && sec[1] * 4 >= cur.len;
  const LC = { guitar: 4, bass: 3 },
    TON = new Set(
      "chords power pedal pent major thirds fours three sweep broken arpmin arpmaj sevenths sweep5 tremolo storm b-pocket b-roots b-oct b-fifth b-pent b-major b-arp b-walkln b-fours".split(
        " ",
      ),
    );
  // everything for this instrument, by level. The ones in more.js say their level themselves
  const allDrills = () => {
    const own = mk[S.o.inst]().map((a, i) => Object.assign([...a], { 8: Math.min(5, Math.floor(i / LC[S.o.inst])) })),
      more = moreDrills(J, chunk)[S.o.inst].map(([lv, ...a]) => {
        if (!a[8]) TON.add(a[0]);
        return Object.assign(a, { 8: lv });
      });
    return [0, 1, 2, 3, 4, 5].flatMap((l) => [...own, ...more].filter((a) => a[8] === l));
  };
  const drills = () => {
    licks();
    tuneFor({});
    L = LV[S.o.inst];
    D = allDrills().map((a, i) => ({
      id: a[0],
      name: a[1],
      desc: a[2],
      ...a[3],
      start: a[4],
      goal: a[5],
      tips: a[6],
      mu: !!a[7],
      ton: TON.has(a[0]),
      i,
      lv: a[8],
    }));
  };
  // ---- saved state
  let S = {
    d: {},
    y: {},
    o: {
      climb: false,
      click: true,
      gap: false,
      gtr: true,
      drum: false,
      fing: false,
      voice: "clean",
      names: false,
      left: false,
      inst: "guitar",
      tg: "std",
      tb: "std",
      bk: true,
      bv: 60,
      oth: true,
      ov: 60,
      loop: false,
      rep: 0,
    },
    cur: "open",
    curb: "b-open",
    mode: "path",
    p: {},
    les: "",
    sc: { s: "minp", k: 9, p: 0, pat: "ud", n: 2, pr: "", sty: "" },
    m: {},
    mid: "",
    ch: { set: "first", sl: [], pat: "four", cb: 4, sty: "" },
    // the song that is open, the guitar part you play, and the sound you chose for each song
    sg: { id: "first", part: "r", v: {} },
  };
  try {
    const q = JSON.parse(localStorage.getItem("riff-gym") || "{}");
    S = {
      ...S,
      ...q,
      o: { ...S.o, ...q.o },
      sc: { ...S.sc, ...q.sc },
      ch: { ...S.ch, ...q.ch },
      sg: { ...S.sg, ...q.sg },
      m: q.m || {},
      p: q.p || {},
    };
  } catch (e) {}
  if (!TUN[S.o.inst]) S.o.inst = "guitar";
  if (S.o.rep === 1) S.o.rep = 0;
  // the path used to be guitar only and put the instrument aside
  if (TUN[S.keep?.inst]) {
    S.o.inst = S.keep.inst;
    delete S.keep.inst;
  }
  if (!SC[S.sc.s]) S.sc.s = "minp";
  drills();
  let cloud = null,
    chain = Promise.resolve();
  const local = () => {
    try {
      localStorage.setItem("riff-gym", JSON.stringify(S));
    } catch (e) {}
  };
  const push = (k, v) => {
    local();
    if (cloud) {
      const c = JSON.parse(JSON.stringify(v));
      chain = chain
        .then(() => cloud.doc(k).set(c))
        .catch(() => {
          $("sv").textContent = "Progress is saved in this browser. It couldn’t be saved to your account.";
        });
    }
  };
  const day = (o = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + o);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const best = (d) => S.d[d.id]?.b || 0,
    // the visitor's own goal, if they set one. A step on the path has its own, apart from the same drill elsewhere
    goalOf = (d) => (d.step ? S.p[d.step] : S.d[d.id])?.g || d.goal,
    done = (d) => best(d) >= goalOf(d),
    tempo = (d) => S.d[d.id]?.t || Math.min(d.start, goalOf(d) || d.start),
    firstOpen = () => D.filter((d) => !done(d));
  const progCur = () => D.find((d) => d.id === (isB() ? S.curb : S.cur)) || D[0];
  let cur = progCur(),
    bpm = tempo(cur);
  // ---- sound
  let ac = null,
    out,
    kb = {},
    nz;
  const audio = () => {
    if (ac) return;
    // an iPhone's silent switch mutes web audio unless the page says it is a player
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch {}
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createDynamicsCompressor();
    out.connect(ac.destination);
    nz = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
    const a = nz.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const n = Math.floor(ac.sampleRate * 0.7),
      ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const y = ir.getChannelData(c);
      let l = 0;
      for (let i = 0; i < n; i++) {
        l += 0.35 * ((Math.random() * 2 - 1) * (1 - i / n) ** 3 - l);
        y[i] = l;
      }
    }
    const cv = ac.createConvolver(),
      wet = ac.createGain();
    cv.buffer = ir;
    wet.gain.value = 0.22;
    gbus = ac.createGain();
    bbus = ac.createGain();
    bbus.gain.value = S.o.bv / 120;
    bbus.connect(out);
    // the other guitar in a song, a little to the side
    obus = ac.createGain();
    obus.gain.value = S.o.ov / 60;
    const side = ac.createStereoPanner?.();
    if (side) side.pan.value = -0.35;
    if (side) obus.connect(side).connect(out);
    else obus.connect(out);
    // the band spreads out and leaves the middle to the player
    for (const [k, x] of [["ep", -0.4], ["dist", 0.4]])
      if (ac.createStereoPanner) {
        PAN[k] = ac.createStereoPanner();
        PAN[k].pan.value = x;
        PAN[k].connect(bbus);
      }
    const bw = ac.createGain();
    bw.gain.value = 0.5;
    bbus.connect(bw).connect(cv);
    gbus.connect(out);
    gbus.connect(cv).connect(wet).connect(out);
    kit();
    ready();
  };
  const vn = () => (isB() ? "bass" : cur.song ? S.sg.v[cur.song.id] || cur.voice || S.o.voice : S.o.voice),
    ready = () =>
      Promise.all([
        prep(vw.ev),
        ...(cur.prog && S.o.bk ? [load("ep"), ...(cur.song ? [] : [load("dist")]), ...(isB() ? [] : [load("bass")])] : []),
        ...(cur.song && S.o.oth ? [...new Set(cur.song.others.map((x) => x.v))].map(load) : []),
      ]);
  // recorded guitar notes, every third fret; downloaded the first time a sound is used. If that fails, the built-in string plays
  let gbus, bbus, obus;
  const PAN = {};
  const VB = {};
  const KEYS = {
    clean: [34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 79, 82],
    acoustic: [34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 79, 82],
    dist: [34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 79, 82],
    bass: [28, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67],
    ep: [50, 54, 58, 62, 66, 70],
  };
  const dec = async (f) => {
    const r = await fetch(`${sounds}/${f}.mp3`);
    if (!r.ok) return null;
    const b = await ac.decodeAudioData(await r.arrayBuffer()),
      y = b.getChannelData(0);
    let mx = 0;
    for (let i = 0; i < y.length; i++) mx = Math.max(mx, Math.abs(y[i]));
    let i = 0;
    while (i < y.length && Math.abs(y[i]) < mx * 0.05) i++;
    return { b, at: Math.max(0, i / b.sampleRate - 0.002) };
  };
  // ---- shapetaker's own recordings (recordings.js): the right string, separate strokes, palm mutes and whole power
  // chords. Only the notes an exercise needs are downloaded. Anything not recorded falls back to the older sounds
  const VO = {};
  const near = (set, s, f) => {
    const fr = REC[vn()]?.[set]?.[NS - s],
      ef = OP[s] + f - STD[NS][s];
    if (!fr) return null;
    // an open string rings differently, so open notes prefer the open recording and fretted notes a fretted one
    const far = (x) => Math.abs(x - ef) + (x === 0 && f > 0 ? 0.5 : 0) - (x === 0 && f === 0 ? 3 : 0),
      c = fr.reduce((a, x) => (far(x) < far(a) ? x : a));
    return Math.abs(c - ef) > 4 ? null : { key: `${set}-${NS - s}-${c}`, set, k: 2 ** ((ef - c) / 12) };
  };
  const wanted = (e, s, f) => {
    const sets = e.pm
      ? ["mute", "down"]
      : /[HPT]/.test(e.st) || (e.st === "D" && e.b % 0.5 > 0.01)
        ? ["soft", "down"]
        : e.st === "U"
          ? ["up", "down"]
          : ["down"];
    for (const x of sets) {
      const r = near(x, s, f);
      if (r) return r;
    }
    return null;
  };
  // root and fifth, with or without the octave, on neighboring strings
  const wholeChord = (e) => {
    if (!REC[vn()] || e.n.length < 2 || e.n.length > 3 || e.bs || e.st === "H" || e.st === "P") return null;
    const n = [...e.n].sort((a, b) => a[0] - b[0]),
      m = n.map(([s, f]) => OP[s] + f);
    if (n.some((x, i) => x[0] !== n[0][0] + i) || m[1] - m[0] !== 7 || (m.length > 2 && m[2] - m[0] !== 12)) return null;
    const r = near(e.pm ? "powermute" : "power", n[0][0], n[0][1]);
    return r && { ...r, n: n[0] };
  };
  const want = (ev) => {
    const v = vn();
    if (!REC[v]) return null;
    const have = (VO[v] ??= {}),
      keys = new Set();
    for (const e of ev) {
      const w = wholeChord(e);
      if (w) keys.add(w.key);
      else for (const [s, f] of e.n) keys.add(wanted(e, s, f)?.key);
    }
    keys.delete(undefined);
    return Promise.all(
      [...keys].map(
        (k) =>
          (have[k] ??= { p: dec(`own-${v}/${k}`).then((x) => (x ? Object.assign(have[k], x) : delete have[k]), () => delete have[k]) }).p,
      ),
    );
  };
  const mine = (w) => {
    const x = w && VO[vn()]?.[w.key];
    return x?.b ? { b: x.b, at: x.at, k: w.k, set: w.set } : null;
  };
  // everything needed to play these notes right now
  const prep = (ev) => Promise.all([load(vn()), want(ev)]);
  // returns once the sound is ready to play; a failed download is tried again the next time it's asked for
  const load = (v) => {
    if (VB[v]) return VB[v].p;
    const o = (VB[v] = { n: {} });
    return (o.p = Promise.all(
      KEYS[v].map(async (m) => {
        try {
const x = await dec(`${v}/${m}`);
          if (x) o.n[m] = x;
        } catch {}
      }),
    ).then(() => {
      if (!Object.keys(o.n).length) delete VB[v];
    }));
  };
  const vget = (v, m) => {
      const o = VB[v]?.n;
      if (!o) return null;
      let c = null;
      for (const k in o) if (c === null || Math.abs(k - m) < Math.abs(c - m)) c = +k;
      return c === null ? null : { ...o[c], k: 2 ** ((m - c) / 12) };
    },
    voice = (m) => vget(vn(), m);
  const bnote = (v, m, t, sec, vol, to, bend) => {
    const x = vget(v, m);
    if (!x) return;
    const q = ac.createBufferSource(),
      g = ac.createGain(),
      end = t + Math.min(2.3, sec);
    q.buffer = x.b;
    q.playbackRate.value = x.k;
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, Math.max(t + 0.01, end - 0.04));
    g.gain.linearRampToValueAtTime(0, end + 0.03);
    if (bend) {
      q.playbackRate.setValueAtTime(x.k * 2 ** (bend.from / 12), t);
      q.playbackRate.linearRampToValueAtTime(x.k * 2 ** (bend.to / 12), t + Math.min(bend.in, sec * 0.5));
    }
    q.connect(g).connect(to || PAN[v] || bbus);
    q.start(t, x.at);
    q.stop(end + 0.04);
    keep(q);
  };
  // a note from one of the other players in a song
  const guest = (o, t, sec) => {
    const { e, m, v } = o,
      soft = /[HPT]/.test(e.st) ? 0.7 : e.st === "U" ? 0.85 : 1,
      vol = ((v === "bass" ? 0.62 : v === "dist" ? 0.27 : 0.4) * soft * (o.w === "l" ? 1.6 : 1) * (e.pm ? 0.7 : 1)) / Math.sqrt(m.length),
      bend = e.bd ? { from: 0, to: e.bd, in: 0.2 } : e.from ? { from: e.from, to: 0, in: 0.09 } : null;
    (e.st === "U" ? [...m].reverse() : m).forEach((x, i) =>
      bnote(v, x, t + i * (m.length > 3 ? 0.011 : 0.006), e.pm ? Math.min(0.13, sec) : sec, vol, v === "bass" ? null : obus, bend),
    );
  };
  const pluck = (m) => {
    if (kb[m]) return kb[m];
    const r = ac.sampleRate,
      f = 440 * 2 ** ((m - 69) / 12),
      M = Math.round(r / f - 0.5),
      len = Math.floor(r * 2.2),
      b = ac.createBuffer(1, len, r),
      y = b.getChannelData(0),
      g = 0.5 * Math.min(0.9995, 0.9955 + 0.00006 * (m - 40) + (m > 64 ? 0.001 : 0));
    let lp = 0,
      mx = 0;
    for (let i = 0; i <= M; i++) {
      lp += 0.55 * (Math.random() * 2 - 1 - lp);
      y[i] = lp;
    }
    for (let i = M + 1; i < len; i++) y[i] = g * (y[i - M] + y[i - M - 1]);
    for (const v of y) mx = Math.max(mx, Math.abs(v));
    for (let i = 0; i < len; i++) y[i] /= mx || 1;
    // a two-point average delays by half a sample, so the loop is M + .5 samples; playback rate takes up the rest exactly
    return (kb[m] = { b, k: (f * (M + 0.5)) / r });
  };
  let live = [];
  const keep = (s) => {
    live.push(s);
    s.onended = () => {
      live = live.filter((q) => q !== s);
    };
  };
  const note = (e, t, sec) => {
    const whole = wholeChord(e),
      chord = mine(whole),
      N = chord ? [whole.n] : e.st === "U" ? [...e.n].reverse() : e.n,
      // hammered, pulled, or slid into: no new pick stroke
      sl = e.st === "H" || e.st === "P" || e.st === "T" || (!!e.from && e.n.length === 1 && !e.scoop),
      hum = (e.st === "U" ? 0.86 : e.b % 1 < 0.01 ? 1.05 : 0.97) * (0.95 + Math.random() * 0.1),
      // softer touches are also darker, as on a real string
      dark = sl ? 4200 : e.st === "U" ? 6500 : 0;
    N.forEach(([s, f], i) => {
      const q = ac.createBufferSource(),
        g = ac.createGain(),
        at = t + i * (N.length > 3 ? 0.011 : N.length > 2 ? 0.007 : 0),
        own = chord || mine(wanted(e, s, f)),
        // without a palm mute recording, choke the note and take the shine off
        damp = e.pm && !/mute/.test(own?.set || ""),
        end = at + (damp ? Math.min(0.26, sec) : Math.min(2.2, e.ring ? sec * 2.5 : sec)),
        rec = own || voice(OP[s] + f),
        // recorded up strokes and soft strokes already sound that way
        real = own?.set === "up" || own?.set === "soft",
        lpf = damp ? (vn() === "dist" ? 1700 : 1100) : real ? 0 : dark;
      let v =
        ((sl ? (own?.set === "soft" ? 0.9 : 0.62) : 1) * (real ? 0.95 + Math.random() * 0.1 : hum) * (rec ? (vn() === "dist" ? 0.42 : 0.6) : 0.5)) / Math.sqrt(N.length);
      // hammer-ons and pull-offs start just after the pick attack, so they sound fretted, not picked
      if (isB()) v *= 1.25;
      if (rec) {
        q.buffer = rec.b;
        q.playbackRate.value = rec.k;
        if (sl) {
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(v, at + 0.007);
        } else g.gain.setValueAtTime(v, at);
      } else {
        const pl = pluck(OP[s] + f);
        q.buffer = pl.b;
        q.playbackRate.value = pl.k;
        g.gain.setValueAtTime(v, at);
      }
      // a slide starts at the fret it came from, a bend climbs after the pick, vibrato sets in once the note has settled
      const bd = e.bd && (!e.bs || e.bs.includes(s)) ? e.bd : 0;
      if (bd || e.vb || e.from) {
        const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
        const r0 = q.playbackRate.value,
          up = Math.min(0.2, sec * 0.4),
          sd = Math.min(0.09, sec * 0.35),
          v0 = at + Math.max(0.22, bd ? up + 0.12 : 0),
          pitch = (x) => {
            let y = 0;
            if (e.from) y += e.from * Math.max(0, 1 - (x - at) / sd);
            if (bd) y += bd * (ease((x - at - 0.03) / up) - (e.rl ? ease((x - at - sec * 0.55) / up) : 0));
            if (e.vb && x > v0) y += 0.22 * Math.min(1, (x - v0) / 0.25) * Math.sin(2 * Math.PI * 5.2 * (x - v0));
            return y;
          };
        q.playbackRate.setValueAtTime(r0 * 2 ** (pitch(at) / 12), at);
        for (let x = at + 0.012; x < end + 0.03; x += 0.012) q.playbackRate.linearRampToValueAtTime(r0 * 2 ** (pitch(x) / 12), x);
      }
      const cut = Math.min(0.05, sec * 0.25);
      if (damp) g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v * 0.05), end);
      else g.gain.setValueAtTime(v, Math.max(at + 0.008, end - cut));
      g.gain.linearRampToValueAtTime(0, end + 0.02);
      if (lpf) {
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = lpf;
        lp.Q.value = 0.4;
        q.connect(lp).connect(g).connect(gbus);
      } else q.connect(g).connect(gbus);
      q.start(at, rec ? rec.at + (sl ? 0.03 : 0) : 0);
      q.stop(end + 0.03);
      keep(q);
    });
  };
  const tick = (t, hi, v = 0.4) => {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "square";
    o.frequency.value = hi ? 1760 : 1175;
    g.gain.setValueAtTime(v * 0.35, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.05);
    keep(o);
  };
  // a drum kit built from scratch: tuned thumps for kick and snare, clashing squares and noise for the metal
  let KB = null;
  const kit = () => {
    const R = ac.sampleRate,
      mkb = (sec, f) => {
        const b = ac.createBuffer(1, Math.floor(R * sec), R),
          y = b.getChannelData(0);
        f(y);
        let m = 0;
        for (const v of y) m = Math.max(m, Math.abs(v));
        for (let i = 0; i < y.length; i++) y[i] *= 0.95 / (m || 1);
        return b;
      },
      rn = () => Math.random() * 2 - 1,
      hp = (y, c) => {
        const a = 1 / (1 + (2 * Math.PI * c) / R);
        let px = 0,
          o = 0;
        for (let i = 0; i < y.length; i++) {
          const x = y[i];
          o = a * (o + x - px);
          px = x;
          y[i] = o;
        }
      },
      metal = (y, dec, cut, ping) => {
        const F = [2.05, 3.07, 4.19, 5.43, 6.79, 8.21].map((x) => x * 207);
        for (let i = 0; i < y.length; i++) {
          const t = i / R;
          let v = 0;
          for (const f of F) v += Math.sin(2 * Math.PI * f * t) > 0 ? 1 : -1;
          y[i] = ((v / 6) * 0.7 + rn() * 0.8) * Math.exp(-t / dec);
        }
        hp(y, cut);
        hp(y, cut);
        if (ping)
          for (let i = 0; i < y.length; i++) {
            const t = i / R;
            y[i] =
              y[i] * 0.5 +
              0.35 * Math.sin(2 * Math.PI * 2960 * t) * Math.exp(-t / 0.12) +
              0.2 * Math.sin(2 * Math.PI * 4310 * t) * Math.exp(-t / 0.2);
          }
      };
    KB = {
      k: mkb(0.42, (y) => {
        let p = 0;
        for (let i = 0; i < y.length; i++) {
          const t = i / R;
          p += (2 * Math.PI * (49 + 118 * Math.exp(-t / 0.022))) / R;
          y[i] =
            Math.tanh(1.8 * Math.sin(p) * Math.exp(-t / 0.13)) +
            (t < 0.006 ? rn() * 0.35 * (1 - t / 0.006) : 0);
        }
      }),
      s: mkb(0.32, (y) => {
        const n = new Float32Array(y.length);
        for (let i = 0; i < y.length; i++) n[i] = rn() * Math.exp(-i / R / 0.075);
        hp(n, 1400);
        for (let i = 0; i < y.length; i++) {
          const t = i / R;
          y[i] =
            0.75 * Math.sin(2 * Math.PI * (188 + 60 * Math.exp(-t / 0.01)) * t) * Math.exp(-t / 0.06) +
            0.35 * Math.sin(2 * Math.PI * 332 * t) * Math.exp(-t / 0.04) +
            n[i];
        }
      }),
      h: mkb(0.09, (y) => metal(y, 0.022, 6500)),
      r: mkb(0.9, (y) => metal(y, 0.22, 5200, 1)),
      c: mkb(1.6, (y) => metal(y, 0.42, 3300)),
    };
  };
  const hit = (t, k, v) => {
    const q = ac.createBufferSource(),
      g = ac.createGain();
    q.buffer = KB[k];
    g.gain.value = { k: 0.85, s: 0.5, h: 0.2, r: 0.16, c: 0.3 }[k] * (v ?? 0.85);
    q.connect(g).connect(v === undefined ? out : bbus);
    q.start(t);
    keep(q);
  };
  // ---- transport: one pass of the drill at a time, so tempo can change between passes
  let sec = [1, 1],
    fin = 0,
    on = false,
    seg = null,
    nextSeg = null,
    sched = 0,
    loops = 0,
    startT = 0,
    timer = 0,
    topB = 0,
    acc = 0;
  const turns = () => S.o.turn && !cur.song;
  const evAll = () => {
    const E = [];
    vw.ev.forEach((e) => E.push([e.b, "n", e]));
    vw.oth?.forEach((o) => E.push([o.b, "o", o]));
    for (let b = 0; b < vw.len; b++) {
      E.push([b, "b", b]);
      E.push([b, "c", b]);
      E.push([b, "d", b % 4 === 0 || b % 4 === 2 ? "k" : "s"]);
      E.push([b, "d", "h"]);
      E.push([b + 0.5, "d", "h"]);
    }
    return E.sort((a, b) => a[0] - b[0]);
  };
  let E = [],
    ix = 0;
  // songs can start anywhere: from is where the tab stands while it is stopped or held, in beats
  let from = 0,
    held = null,
    slowest = 0;
  const hush = () => {
    for (const s of live)
      try {
        s.stop();
      } catch {}
    live = [];
  };
  const where = () => {
    if (!on || held) return from;
    const p = pos();
    return p.cd ? from : Math.max(0, p.x);
  };
  // carry on from this beat at the tempo of now
  const jump = (x, t) => {
    segs = [];
    fin = 0;
    seg = { ...seg, t: t - (x * 60) / bpm, b: bpm };
    ix = E.findIndex((e) => e[0] >= x - 1e-6);
    if (ix < 0) ix = E.length;
  };
  const seek = (x) => {
    from = Math.max(0, Math.min(vw.len - 1, x));
    if (on && !held) {
      hush();
      const t = ac.currentTime + 0.08;
      startT = Math.min(startT, t);
      jump(from, t);
    }
  };
  // Start waits for the recordings, but never more than a few seconds
  let pending = 0;
  // keeps a phone's screen on while a drill plays. The browser drops the lock itself when the page is hidden
  let lock = null;
  const awake = async () => {
    if (lock || !navigator.wakeLock || document.hidden) return;
    try {
      const l = await navigator.wakeLock.request("screen");
      if (!on || dead || lock) return void l.release();
      lock = l;
      l.addEventListener("release", () => lock === l && (lock = null));
    } catch {}
  };
  const asleep = () => {
    lock?.release().catch(() => {});
    lock = null;
  };
  // back from another app or a phone call: the sound may have been cut off. Pick it up again, or stop cleanly
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden || !on) return;
      awake();
      if (ac.state === "running") return;
      ac.resume().catch(() => {});
      setTimeout(() => !dead && on && ac.state !== "running" && stop(), 600);
    },
    { signal },
  );
  // how a sound repeats tells its pitch. Returns Hz, or null when there's nothing clear to hear
  function hear(y, sr) {
    const D_ = Math.max(1, Math.round(sr / 24000)),
      r = sr / D_,
      x = new Float32Array(Math.floor(y.length / D_)),
      N = 2048,
      hi = Math.min(Math.floor(r / 27), x.length - N - 1);
    let dc = 0;
    for (let i = 0; i < x.length; i++) {
      let a = 0;
      for (let k = 0; k < D_; k++) a += y[i * D_ + k];
      dc += x[i] = a / D_;
    }
    dc /= x.length;
    let e0 = 0;
    for (let i = 0; i < x.length; i++) x[i] -= dc;
    for (let i = 0; i < N; i++) e0 += x[i] * x[i];
    if (Math.sqrt(e0 / N) < 0.0015) return null;
    const v = new Float32Array(hi + 1);
    let e1 = e0,
      top = 0,
      from = 0;
    for (let l = 1; l <= hi; l++) {
      e1 += x[l + N - 1] ** 2 - x[l - 1] ** 2;
      let c = 0;
      for (let i = 0; i < N; i++) c += x[i] * x[i + l];
      v[l] = (2 * c) / (e0 + e1 + 1e-12);
      if (!from && v[l] < 0) from = l;
      if (from && v[l] > top) top = v[l];
    }
    if (!from || top < 0.8) return null;
    const peak = (l) => {
      const a = v[l - 1],
        b = v[l],
        c = v[l + 1],
        q = a - 2 * b + c;
      return q ? l + (0.5 * (a - c)) / q : l;
    };
    let l = from + 1;
    while (l < hi && !(v[l] > top * 0.93 && v[l] >= v[l - 1] && v[l] >= v[l + 1])) l++;
    if (l >= hi) return null;
    // several periods later the same peak gives a finer reading
    let p = peak(l);
    for (let k = 2; k <= 6 && p * k < hi - 3; k++) {
      let m = Math.round(p * k);
      for (const z of [m - 2, m - 1, m + 1, m + 2]) if (v[z] > v[m]) m = z;
      if (v[m] < top * 0.8) break;
      p = peak(m) / k;
    }
    return r / p;
  }
  let tn = null,
    tasks = 0;
  const tsay = (t) => {
    if ($("tnt").textContent !== t) $("tnt").textContent = t;
  };
  function tstrings() {
    const t = tun()[1],
      nz = t.map((m) => NN[pc(m)]);
    if (nz.length === 6 && nz[5] === nz[0]) nz[5] = nz[5].toLowerCase();
    $("ptune").innerHTML = nz
      .map(
        (n, s) =>
          `<button type="button" data-s="${s}" class="${tn?.ok.has(s) ? "ok" : ""}" aria-pressed="${tn?.only === s}">${n}<small>${tn?.ok.has(s) ? "in tune" : s === 0 ? "thickest" : s === nz.length - 1 ? "thinnest" : "\u00a0"}</small></button>`,
      )
      .join("");
  }
  // in the path it's part of the step; from the button at the top it opens above whatever is there
  function tshow(open, step) {
    if (!open) tstop();
    $("tnr").hidden = !open;
    $("tno").setAttribute("aria-pressed", open);
    if (!open) return;
    if (step) $("tips").before($("tnr"));
    else {
      $("dn").before($("tnr"));
      if (on) stop();
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      $("tnl").hidden = true;
      tsay("This browser can’t listen here. Tap a string and match it by ear.");
    } else if (!tn) tsay("Press Listen, then play one string at a time.");
    tstrings();
  }
  function tstop(msg) {
    tasks++;
    if (!tn) return;
    clearInterval(tn.timer);
    tn.stream.getTracks().forEach((t) => {
      t.onended = null;
      t.stop();
    });
    tn.nodes.forEach((n) => n.disconnect());
    tn = null;
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch {}
    $("tnl").textContent = "Listen";
    $("tnd").hidden = true;
    $("tnn").textContent = "–";
    $("tnm").className = "";
    tsay(typeof msg === "string" ? msg : "Press Listen, then play one string at a time.");
    tstrings();
  }
  async function tinputs() {
    const all = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
    if (!tn) return;
    const now = tn.stream.getAudioTracks()[0]?.getSettings().deviceId;
    $("tns").textContent = "";
    all.forEach((d, i) => $("tns").add(new Option(d.label || `Input ${i + 1}`, d.deviceId, false, d.deviceId === now)));
    $("tnd").hidden = !all.length;
  }
  async function tlisten(id, chosen) {
    tstop();
    const me = ++tasks;
    if (on) stop();
    audio();
    ac.resume();
    $("tnl").textContent = "Waiting…";
    tsay("Your browser may ask to use the microphone. Allow it, even for an audio interface.");
    // the browser's cleanup is made for voices and would eat a guitar
    const ask = (dev) =>
      navigator.mediaDevices.getUserMedia({
        audio: {
          ...(dev ? { deviceId: { exact: dev } } : {}),
          channelCount: { ideal: 2 },
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    let stream;
    try {
      if (navigator.audioSession) navigator.audioSession.type = "play-and-record";
    } catch {}
    try {
      stream = await ask(id).catch((e) => {
        // the input used last time may be unplugged today
        if (id && !chosen && /Overconstrained|NotFound/.test(e.name)) return ask();
        throw e;
      });
    } catch (e) {
      if (dead || me !== tasks) return;
      $("tnl").textContent = "Listen";
      try {
        if (navigator.audioSession) navigator.audioSession.type = "playback";
      } catch {}
      tsay(
        /NotAllowed|Security/.test(e.name)
          ? "The browser blocked listening. Allow the microphone for this site in your browser’s settings, or tap a string and match it by ear."
          : /NotFound|Overconstrained/.test(e.name)
            ? "Couldn’t find that input. Check that it’s plugged in, then press Listen again."
            : "Couldn’t open that input. Another program may be using it.",
      );
      return;
    }
    if (dead || me !== tasks) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    if (chosen) {
      S.o.mic = id;
      local();
    }
    // an interface often has the guitar on its second input, so listen to both sides and follow the louder one
    const src = ac.createMediaStreamSource(stream),
      two = ac.createChannelSplitter(2),
      mute = ac.createGain(),
      size = 2 ** Math.ceil(Math.log2(3000 * Math.max(1, Math.round(ac.sampleRate / 24000)))),
      ears = [0, 1].map((c) => {
        const a = ac.createAnalyser();
        a.fftSize = Math.min(32768, size);
        two.connect(a, c);
        a.connect(mute);
        return a;
      });
    mute.gain.value = 0;
    src.connect(two);
    mute.connect(ac.destination);
    tn = { stream, nodes: [src, two, mute, ...ears], only: null, ok: new Set(), last: [], s: -1, quiet: 0 };
    stream.getAudioTracks()[0].onended = () => tstop("That input was unplugged. Press Listen to start again.");
    $("tnl").textContent = "Stop listening";
    tsay("Listening. Play one string and let it ring.");
    tstrings();
    tinputs().catch(() => {});
    const buf = ears.map((a) => new Float32Array(a.fftSize));
    tn.timer = setInterval(() => {
      if (!tn || live.length) return;
      const loud = buf.map((b, i) => {
          ears[i].getFloatTimeDomainData(b);
          let e = 0;
          for (let k = 0; k < b.length; k += 4) e += b[k] * b[k];
          return e;
        }),
        hz = hear(buf[loud[1] > loud[0] ? 1 : 0], ac.sampleRate);
      if (!hz) {
        if (++tn.quiet > 12) $("tnm").classList.add("idle");
        tn.last = [];
        return;
      }
      tn.quiet = 0;
      const t = tun()[1],
        off = t.map((m) => 1200 * Math.log2(hz / (440 * 2 ** ((m - 69) / 12)))),
        s = tn.only ?? off.reduce((a, c, i) => (Math.abs(c) < Math.abs(off[a]) ? i : a), 0);
      if (s !== tn.s) tn.last = [];
      tn.s = s;
      tn.last = [...tn.last, off[s]].slice(-5);
      if (tn.last.length < 3) return;
      const c = [...tn.last].sort((a, b) => a - b)[Math.floor(tn.last.length / 2)],
        good = Math.abs(c) <= 4;
      $("tnn").textContent = $("ptune").children[s].firstChild.textContent;
      $("tnm").className = good ? "on ok" : "on";
      $("tni").style.left = `${50 + Math.max(-50, Math.min(50, c))}%`;
      tsay(
        good
          ? "In tune."
          : `${Math.abs(c) > 100 ? "Much too" : Math.abs(c) > 15 ? "Too" : "A little too"} ${c < 0 ? "low. Tighten the string." : "high. Loosen the string."}`,
      );
      if (good && tn.last.length === 5 && !tn.ok.has(s)) {
        tn.ok.add(s);
        tstrings();
        if (tn.ok.size === t.length) {
          tsay("Every string is in tune.");
          if (S.mode === "path" && les?.go.tune && !pdone(les)) {
            pmark(les, { v: 1 });
            pathUI();
          }
        }
      }
    }, 80);
  }
  async function start() {
    tstop();
    audio();
    ac.resume();
    const me = ++pending;
    $("go").textContent = "Loading…";
    await Promise.race([ready(), new Promise((r) => setTimeout(r, 4000))]);
    if (dead || me !== pending) return;
    if (on) stop();
    run();
  }
  function run() {
    pending = 0;
    on = true;
    loops = 0;
    topB = bpm;
    E = evAll();
    ix = 0;
    const t = ac.currentTime + 0.12,
      s = 60 / bpm;
    for (let i = 0; i < 4; i++) tick(t + i * s, i === 0, 0.5);
    fin = 0;
    ready();
    startT = t + 4 * s;
    seg = { t: startT, b: bpm, i: 0, o: 0 };
    slowest = bpm;
    if (from) jump(from, startT);
    $("rate").hidden = true;
    $("nextrow").hidden = true;
    $("go").textContent = "Stop";
    clearInterval(timer);
    timer = setInterval(pump, 25);
    awake();
    pump();
  }
  function pump() {
    if (!on || held) return;
    if (fin) {
      if (ac.currentTime >= fin) stop();
      return;
    }
    const hz = ac.currentTime + 0.15;
    for (let guard = 0; guard < 4000; guard++) {
      if (ix >= E.length) {
        const t = seg.t + (vw.len * 60) / seg.b;
        let b = bpm;
        loops++;
        if (RP() && !wk && loops >= RP()) {
          fin = t;
          return;
        }
        const every = Math.max(1, Math.round(32 / vw.len));
        if (S.o.climb && loops % every === 0 && bpm < goalOf(cur)) {
          b = Math.min(goalOf(cur), bpm + 4);
          bpm = b;
          paintB();
        }
        segs.push(seg);
        seg = { t, b, i: seg.i + 1, o: seg.o + vw.len };
        topB = Math.max(topB, b);
        ix = 0;
      }
      const [b, k, v] = E[ix],
        t = seg.t + (b * 60) / seg.b;
      if (t > hz) break;
      ix++;
      if (k === "n") {
        if (S.o.gtr && !(turns() && seg.i % 2)) note(v, t, (v.d * 60) / seg.b);
      } else if (k === "o") {
        if (v.w === "b" ? S.o.bk : S.o.oth) guest(v, t, (v.d * 60) / seg.b);
      } else if (k === "b") {
        if (backing()) bkBeat(t, 60 / seg.b, (cur.sync ? (sec[0] - 1) * 4 : seg.o) + v);
      } else if (k === "c") {
        const bar = Math.floor(v / 4) + (seg.i * vw.len) / 4;
        if (S.o.click && !(S.o.gap && Math.floor(bar) % 2)) tick(t, v % 4 === 0);
      } else if (S.o.drum && !backing()) hit(t, v);
    }
    if (wk && wk.left() <= 0) stop();
  }
  let segs = [];
  function stop() {
    if (pending) {
      pending = 0;
      $("go").textContent = "Start";
    }
    if (!on) return;
    // a song waits at the bar where you stopped it
    const ended = !!fin;
    if (cur.song) from = ended ? 0 : Math.max(0, Math.min(vw.len - 4, Math.floor((where() + 0.05) / 4) * 4));
    held = null;
    on = false;
    asleep();
    clearInterval(timer);
    const secs = Math.max(0, ac.currentTime - startT);
    for (const s of live) {
      try {
        s.stop();
      } catch (e) {}
    }
    live = [];
    segs = [];
    $("go").textContent = "Start";
    if (secs > 2) {
      const k = day();
      S.y[k] = Math.round((S.y[k] || 0) + secs);
      push("y-" + k, { s: S.y[k] });
    }
    if (wk) wk.used += secs;
    if (S.mode === "path" && les?.go.t) {
      const s0 = (S.p[les.id]?.s || 0) + Math.round(secs);
      pmark(les, { s: s0, ...(s0 >= les.go.t * 60 ? { v: 1 } : {}) });
    }
    // a song only counts when it was played to the end, all of it at this speed
    const counts = cur.song
      ? ended && whole() && slowest === bpm && secs >= (vw.len * 60 * 0.9) / bpm
      : !cur.jam && cur.ev.length && secs >= Math.min(5, (vw.len * 60) / bpm);
    if (counts) {
      $("rq").textContent = cur.song ? `The whole song at ${pct()}% speed. How was it?` : `How was that at ${bpm} BPM?`;
      $("rate").hidden = false;
    }
    paint();
    if (S.mode === "path" && les) pathUI();
  }
  const pos = () => {
    const t = ac.currentTime - (ac.outputLatency || 0);
    let s = seg;
    for (const q of segs)
      if (t < q.t + (vw.len * 60) / q.b) {
        s = q;
        break;
      }
    segs = segs.filter((q) => t < q.t + (vw.len * 60) / q.b + 0.1);
    return { x: ((t - s.t) * s.b) / 60, cd: t < startT, i: s.i, o: s.o };
  };
  function rate(r) {
    const d = cur,
      o = S.d[d.id] || { b: 0, h: [] },
      was = done(d);
    if (r === 2) o.b = Math.max(o.b || 0, bpm);
    o.h = [...(o.h || []), [Date.now(), bpm, r]].slice(-40);
    const now = bpm;
    bpm = Math.max(30, Math.min(cur.song ? cur.goal : 260, bpm + (r === 2 ? 5 : r === 1 ? 0 : -8)));
    o.t = bpm;
    S.d[d.id] = o;
    push("d-" + d.id, o);
    $("rate").hidden = true;
    if (S.mode === "path" && les) {
      if (les.go.g && r === 2 && now >= goalOf(d)) pmark(les, { v: 1 });
      paint();
      pathUI();
      if (pdone(les))
        $("pfoot").scrollIntoView({
          block: "nearest",
          behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth",
        });
      return;
    }
    const nd = S.mode === "prog" ? D[d.i + 1] : S.mode === "lick" ? KL[KL.indexOf(d) + 1] : null;
    if (wk) {
      wk.next();
      return;
    }
    if (!was && done(d) && nd) {
      $("nx").textContent = `Goal reached. Next ${nd.lick ? "lick" : "drill"}: ${nd.name}`;
      $("nx").onclick = () => pick(nd);
      $("nextrow").hidden = false;
    }
    paint();
  }
  // ---- workout
  let wk = null;
  const plan = () => {
    const op = firstOpen(),
      dn = D.filter(done),
      w = dn.length ? dn[Math.floor(Date.now() / 864e5) % dn.length] : D[0],
      a = op.find((d) => d !== w) || D[Math.min(20, D.length - 1)],
      b = op.find((d) => d !== w && d !== a && !d.mu) || D.find((d) => d !== w && d !== a),
      kn = KL.filter((d) => !done(d)),
      c = kn[0] || KL[Math.floor(Date.now() / 864e5) % KL.length];
    return [
      [w, "Warm-up"],
      [a, "Main drill"],
      [b, "Second drill"],
      [c, "A lick to finish"],
    ];
  };
  let PL = plan();
  function workout() {
    if (wk) {
      if (on) stop();
      wk = null;
      $("rate").hidden = true;
      $("nextrow").hidden = true;
      PL = plan();
      paint();
      return;
    }
    PL = plan();
    wk = {
      i: 0,
      used: 0,
      left() {
        return 150 - this.used - (on ? Math.max(0, ac.currentTime - startT) : 0);
      },
      next() {
        this.i++;
        this.used = 0;
        if (this.i >= 4) {
          wk = null;
          PL = plan();
          $("wt").textContent = "Workout done. Nice work. Rest your hands, then come back tomorrow.";
          paint();
          return;
        }
        const d = PL[this.i][0];
        pick(d, 1);
        $("nx").textContent = `Next: ${d.name}`;
        $("nx").onclick = start;
        $("nextrow").hidden = false;
        paint();
      },
    };
    pick(PL[0][0], 1);
    start();
  }
  // ---- views
  const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const pct = () => Math.round((bpm / cur.goal) * 100);
  const paintB = () => {
    if (document.activeElement !== $("bpm")) $("bpm").value = bpm;
    const nps = bpm / 60 / cur.min;
    $("spn").textContent = cur.jam
      ? "Make something up over the chords."
      : cur.chords || S.mode === "path" || !cur.ev.length
        ? ""
        : `${nps < 10 ? nps.toFixed(1) : Math.round(nps)} notes a second`;
    $("spn").hidden = !$("spn").textContent;
    $("spg").hidden = !!cur.jam || !!cur.song || !cur.ev.length || !cur.goal;
    if (document.activeElement !== $("goal")) $("goal").value = goalOf(cur);
    $("goalr").hidden = goalOf(cur) === cur.goal;
    $("goalr").textContent = `Back to ${cur.goal}`;
    if (cur.song) {
      A("#spd button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.p === pct()));
      $("spb").textContent = `${bpm} BPM`;
    }
  };
  function streak() {
    let n = 0,
      i = (S.y[day()] || 0) >= 60 ? 0 : -1;
    while ((S.y[day(i)] || 0) >= 60) {
      n++;
      i--;
    }
    return n;
  }
  function paint() {
    paintB();
    if (S.mode === "mine") mlist();
    const k = streak(),
      td = S.y[day()] || 0;
    $("stat").textContent =
      `${k ? k + "-day streak" : ""}${k && td ? ", " : ""}${td ? `${td < 60 ? "under 1" : Math.floor(td / 60)} min today` : ""}`;
    $("sets").textContent = `${isB() ? "Bass" : "Guitar"}, ${tun()[0]}`;
    tgs();
    A(".vc").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === vn()));
    $("prog").innerHTML = L.map(
      ([n, t], l) =>
        `<details name="rg-prog"${(D.includes(cur) ? cur : progCur()).lv === l ? " open" : ""}><summary><b>Level ${l + 1}: ${n}</b><small>${((q) => (q.every(done) ? "Finished" : `${q.filter(done).length} of ${q.length}`))(D.filter((d) => d.lv === l))}</small></summary><p>${t}</p><div class="ds">${D.filter((d) => d.lv === l)
          .map(
            (d) =>
              `<button type="button" data-d="${d.i}" class="${done(d) ? "ok" : ""}" aria-current="${d === cur}"><i>${done(d) ? "✓" : d.i + 1}</i><span>${d.name}</span><small>${best(d) ? best(d) + " of " : "goal "}${goalOf(d)}</small><u style="--p:${Math.min(100, (best(d) / goalOf(d)) * 100)}%"></u></button>`,
          )
          .join("")}</div></details>`,
    ).join("");
    $("lks").innerHTML = KG.map(([g, t], gi) => {
      const mine = KL.filter((d) => d.gi === gi),
        dn = mine.filter(done).length;
      return `<details name="rg-lks"${(cur.lick ? cur.gi : 0) === gi ? " open" : ""}><summary><b>${g}</b><small>${dn === mine.length ? "Finished" : `${dn} of ${mine.length}`}</small></summary><p>${t}</p><div class="ds">${mine
        .map(
          (d) =>
            `<button type="button" data-k="${d.id}" class="${done(d) ? "ok" : ""}" aria-current="${d === cur}"><i>${done(d) ? "✓" : "♪"}</i><span>${d.name}</span><small>${best(d) ? best(d) + " of " : "goal "}${goalOf(d)}</small><u style="--p:${Math.min(100, (best(d) / goalOf(d)) * 100)}%"></u></button>`,
        )
        .join("")}</div></details>`;
    }).join("");
    $("sgs").innerHTML = SONGS.map((s) => {
      const id = `sg-${s.id}-${isB() ? "b" : S.sg.part}`,
        b = S.d[id]?.b || 0,
        ok = b >= s.bpm;
      return `<button type="button" data-k="${s.id}" class="${ok ? "ok" : ""}" aria-current="${cur.song?.id === s.id}"><i>${ok ? "✓" : "♪"}</i><span>${s.name}</span><small>${b && !ok ? Math.round((b / s.bpm) * 100) + "%" : s.level}</small><em>${s.about}</em></button>`;
    }).join("");
    const n = D.filter(done).length;
    $("bh").textContent = `Your bar: ${n} of ${D.length} plates`;
    let o =
      '<rect x="20" y="89" width="860" height="12" rx="6" fill="#8f8778"/><rect x="250" y="80" width="12" height="30" rx="3" fill="#6a6355"/><rect x="638" y="80" width="12" height="30" rx="3" fill="#6a6355"/>';
    D.forEach((d, i) => {
      const sd = i % 2,
        k = Math.floor(i / 2),
        room = Math.ceil(D.length / 2),
        gap = Math.min(14, 224 / room),
        x = sd ? 656 + k * gap : 242 - gap * 0.8 - k * gap,
        h = 166 - Math.floor(k / 2) * (276 / room),
        c = ["#e5383b", "#2f7de1", "#ffc300", "#2fa84f"][k % 4],
        f = i < n;
      o += `<rect x="${x}" y="${95 - h / 2}" width="${gap * 0.8}" height="${h}" rx="4" fill="${f ? c : "none"}" stroke="${f ? c : "currentColor"}" stroke-opacity="${f ? 1 : 0.3}" stroke-width="2"/>`;
    });
    $("bar").innerHTML = o;
    const ds = [...Array(14)].map((_, i) => S.y[day(i - 13)] || 0),
      mx = Math.max(600, ...ds);
    $("mh").textContent =
      `Last 14 days: ${((q) => (q === 1 ? "1 minute" : q + " minutes"))(Math.round(ds.reduce((a, b) => a + b, 0) / 60))}`;
    $("wkb").innerHTML = ds
      .map((s) => `<div style="height:${(s / mx) * 100}%" title="${Math.round(s / 60)} min"></div>`)
      .join("");
    $("wkl").innerHTML = ds.map((_, i) => `<span>${Number(day(i - 13).slice(8))}</span>`).join("");
    $("steps").innerHTML = PL.map(
      ([d, l], i) => `<div class="${wk && wk.i === i ? "on" : ""}">${d.name}<small>${l}</small></div>`,
    ).join("");
    $("wgo").textContent = wk ? "End workout" : "Start workout";
  }
  function pick(d, q, ks) {
    if (on) stop();
    if (!q && wk) {
      wk = null;
      PL = plan();
    }
    cur = d;
    if (d.i !== undefined && S.mode === "prog") S[isB() ? "curb" : "cur"] = d.id;
    if (d.lick && S.mode === "lick") S.lk = { ...S.lk, [S.o.inst]: d.id };
    if (d.song) S.sg.id = d.song.id;
    if (S.mode === "prog") {
      $("pback").hidden = !d.prog;
      $("sty").hidden = !!d.lick;
      $("bv").value = S.o.bv;
    }
    tuneFor(d);
    bpm = tempo(d);
    const bars = Math.max(1, Math.ceil(d.len / 4));
    if (!ks || sec[1] > bars) sec = [1, bars];
    view();
    local();
    $("rate").hidden = true;
    $("nextrow").hidden = true;
    A("[data-o=drum]").forEach((b) => (b.hidden = backing()));
    $("dn").textContent = d.name;
    $("dl").textContent = d.sub || `Drill ${d.i + 1}, level ${d.lv + 1}: ${L[d.lv][0]}`;
    $("dt").hidden = !(d.ton && !uni(tun()[1]));
    $("dt").textContent =
      `This one is written for standard tuning, so tune back for it. ${tun()[0]} still applies to scales, your own tabs and the finger drills.`;
    $("legp").hidden = !isB();
    $("vrow").hidden = isB();
    $("dd").textContent = d.desc;
    $("tips").innerHTML = d.tips.map((t) => `<li>${t}</li>`).join("");
    if (d.song) songUI();
    neck();
    paint();
  }
  let shown = -1,
    NK = {};
  function neck() {
    NK = {};
    const U = {};
    (cur.map || cur.ev.flatMap((e) => e.n)).forEach(([s, f, g]) => (U[s + "-" + f] = [s, f, g]));
    // in a song the frets stay put for a whole section, whatever is lit
    const fr = Object.values(cur.reach ? Object.fromEntries(cur.reach.map((u) => [u[0] + "-" + u[1], u])) : U)
      .map((u) => u[1])
      .filter((f) => f > 0);
    let lo = fr.length ? Math.min(...fr) : 1,
      hi = fr.length ? Math.max(...fr) : 4;
    if (lo <= 3) lo = 1;
    while (hi - lo < 4) hi++;
    const n = hi - lo + 1,
      x0 = 58,
      VW = innerWidth < 600 ? 480 : 900,
      fw = (VW - x0 - 10) / n,
      gp = NS > 4 ? 24 : 32,
      y = (s) => 18 + (NS - 1 - s) * gp + (NS === 5 ? 12 : NS === 4 ? 12 : 0),
      M = (x) => (S.o.left ? VW - x : x),
      nmz = names();
    let o = `<rect x="${S.o.left ? 10 : x0}" y="8" width="${n * fw}" height="140" fill="#37271b"/>`;
    for (let i = 0; i <= n; i++)
      o += `<path d="M${M(x0 + i * fw)} 8V148" stroke="#bdb6a6" stroke-width="${i === 0 && lo === 1 ? 9 : 3}"/>`;
    for (let i = 0; i < n; i++)
      o += `<text x="${M(x0 + (i + 0.5) * fw)}" y="168" fill="#cbc6bd" font-size="16" font-weight="600" text-anchor="middle">${lo + i}</text>`;
    for (let s = 0; s < NS; s++)
      o += `<path d="M${M(x0)} ${y(s)}H${M(x0 + n * fw)}" stroke="#d9d4c8" stroke-width="${(NS < 6 ? 1.8 : 1) + (NS - 1 - s) * 0.4}"/><text x="${M(12)}" y="${y(s) + 5}" fill="#cbc6bd" font-size="15" font-weight="600" text-anchor="middle">${nmz[s]}</text>`;
    if (!cur.chords && !cur.song) {
      const Z = {};
      cur.ev.forEach((e, i) => {
        if (!i || (e.st !== "H" && e.st !== "P")) return;
        e.n.forEach(([s, f]) => {
          const w = cur.ev[i - 1].n.find((z) => z[0] === s);
          if (w && w[1] !== f) {
            const [a, b] = [w[1], f].sort((x, y) => x - y);
            Z[s + "-" + a + "-" + b] = [s, a, b];
          }
        });
      });
      Object.values(Z).forEach(([s, a, b]) => {
        const q = (f) => M(f ? x0 + (f - lo + 0.5) * fw : 36),
          A_ = q(a),
          B_ = q(b),
          d = Math.sign(B_ - A_) * 8;
        o += `<path d="M${A_ + d} ${y(s) - 9}Q${(A_ + B_) / 2} ${y(s) - 22} ${B_ - d} ${y(s) - 9}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
      });
    }
    Object.entries(U).forEach(([k, [s, f, g]]) => {
      const x = M(f ? x0 + (f - lo + 0.5) * fw : 36),
        rt = cur.root !== undefined && pc(OP[s] + f) === cur.root,
        tx = S.o.names
          ? cur.scale && SC[S.sc.s][1].some((q) => q[0] === pc(OP[s] + f - cur.root))
            ? spell(
                key(S.sc.s, S.sc.k),
                pc(OP[s] + f - cur.root),
                SC[S.sc.s][1].find((q) => q[0] === pc(OP[s] + f - cur.root))[1],
              )
            : NN[pc(OP[s] + f)]
          : g;
      o += `<g data-k="${k}" opacity=".6"><circle cx="${x}" cy="${y(s)}" r="${rt ? 12 : 11}" fill="${FC[g]}" stroke="#fff" stroke-width="${rt ? 4 : 0}"/><text x="${x}" y="${y(s) + 5}" fill="${INK[g]}" font-size="14" font-weight="700" text-anchor="middle">${tx}</text></g>`;
    });
    const v = $("fb");
    v.setAttribute("viewBox", `0 0 ${VW} 176`);
    v.setAttribute(
      "aria-label",
      S.o.names ? "Fretboard with note names" : "Fretboard with the suggested finger on each note",
    );
    v.innerHTML = o;
    A("g", v).forEach((g) => (NK[g.dataset.k] = g));
  }
  const cv = $("roll"),
    cx = cv.getContext("2d");
  let PX = 100,
    Wd = 0,
    Hd = 0,
    lit = "";
  const fit = () => {
    const r = devicePixelRatio || 1;
    Wd = cv.clientWidth;
    Hd = cv.clientHeight;
    cv.width = Wd * r;
    cv.height = Hd * r;
    cx.setTransform(r, 0, 0, r, 0, 0);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(cv);
  function draw() {
    const p = on && !held ? pos() : { x: from, cd: false, i: 0, o: 0 },
      px = Math.max(70, Math.min(124, 29 / cur.min)),
      x0 = Math.min(Wd * 0.2, 150),
      y = (s) => 44 + (NS - 1 - s) * (NS > 4 ? 27 : 35) + (NS === 5 ? 14 : NS === 4 ? 16 : 0),
      Xx = (b) => x0 + (b - p.x) * px;
    cx.fillStyle = "#0b0906";
    cx.fillRect(0, 0, Wd, Hd);
    cx.textBaseline = "middle";
    cx.textAlign = "center";
    const b0 = Math.floor(p.x - x0 / px) - 1,
      b1 = Math.ceil(p.x + (Wd - x0) / px) + 1;
    for (let b = b0; b <= b1; b++) {
      const m = ((b % vw.len) + vw.len) % vw.len;
      if (
        b < 0 ||
        (RP() &&
          (p.i || 0) + Math.floor(b / vw.len) >= RP() &&
          !(m === 0 && (p.i || 0) + b / vw.len === RP()))
      )
        continue;
      const cb = cur.prog?.cb;
      if (
        cb &&
        (backing() || cur.chords) &&
        m % Math.min(4, cb) === 0 &&
        !(RP() && (p.i || 0) + Math.floor(b / vw.len) >= RP())
      ) {
        const pp = cur.prog.c,
          gb = cur.sync ? (sec[0] - 1) * 4 + m : (p.o || 0) + b;
        cx.textAlign = "left";
        cx.fillStyle = "#d7b56d";
        cx.font = `700 17px ${FONT}`;
        const ci = Math.floor(gb / cb) % pp.length;
        // two chords a bar: only name the second one when it is another chord
        if (m % 4 === 0 || pp[ci].t !== pp[(ci || pp.length) - 1].t) cx.fillText(pp[ci].t, Xx(b) + 5, 236);
        cx.textAlign = "center";
      }
      cx.fillStyle = m === 0 ? "#d7b56d" : m % 4 === 0 ? "rgba(255,255,255,.6)" : "rgba(255,255,255,.16)";
      cx.fillRect(Xx(b) - 1, 28, m % 4 === 0 ? 2 : 1, 166);
    }
    for (let s = 0; s < NS; s++) {
      cx.fillStyle = "#a39d90";
      cx.fillRect(0, y(s) - (1 + (NS - 1 - s) * 0.3) / 2, Wd, 1 + (NS - 1 - s) * 0.3);
    }
    let nowK = [];
    for (
      let l = Math.max(0, Math.floor((p.x - x0 / px) / vw.len));
      l <= Math.floor((p.x + Wd / px) / vw.len) + 1;
      l++
    )
      for (const e of vw.ev) {
        if (RP() && (p.i || 0) + l >= RP()) break;
        const b = e.b + l * vw.len,
          x = Xx(b);
        if (x < -90 || x > Wd + 20) continue;
        const a = on && !p.cd && p.x >= b - 0.02 && p.x < b + e.d;
        if (a) nowK = e.n.map((n) => n[0] + "-" + n[1]);
        for (const [s, f, g] of e.n) {
          const yy = y(s);
          if (e.d > cur.min * 1.5) {
            cx.globalAlpha = 0.4;
            cx.fillStyle = FC[g];
            cx.fillRect(x, yy - 4, e.d * px - 16, 8);
            cx.globalAlpha = 1;
          }
          cx.beginPath();
          cx.arc(x, yy, a ? 14 : 12, 0, 7);
          cx.fillStyle = FC[g];
          cx.globalAlpha = p.x > b + e.d ? 0.35 : 1;
          cx.fill();
          if (a) {
            cx.lineWidth = 3;
            cx.strokeStyle = "#fff";
            cx.stroke();
          }
          cx.fillStyle = INK[g];
          cx.font = `700 14px ${FONT}`;
          cx.fillText(S.o.fing ? g : f, x, yy + 1);
          cx.globalAlpha = 1;
        }
        // hammer-ons and pull-offs: a curve from the note before, as printed tab does it. Slides: a slanted line
        if ((e.st === "H" || e.st === "P" || e.sl) && (b > 0 || e.scoop)) {
          const k = vw.ev.indexOf(e),
            q = k ? vw.ev[k - 1] : vw.ev[vw.ev.length - 1],
            xq = Xx(q.b + (k ? l : l - 1) * vw.len);
          cx.strokeStyle = "#fff";
          cx.lineWidth = 2.4;
          cx.globalAlpha = p.x > b + e.d ? 0.35 : 1;
          for (const [s, f] of e.n) {
            const w = q.n.find((z) => z[0] === s),
              yy = y(s);
            if ((!w && !e.scoop) || (!f && e.sl)) continue;
            cx.beginPath();
            if (e.sl && e.st !== "H" && e.st !== "P") {
              const f0 = e.scoop ? f + e.from : w[1];
              if (f0 === f || (!f0 && !e.scoop)) continue;
              const up = f > f0 ? 1 : -1,
                a0 = e.scoop ? x - 30 : Math.max(xq + 15, x - 46);
              cx.moveTo(a0, yy + 6 * up);
              cx.lineTo(x - 15, yy - 6 * up);
              cx.stroke();
            } else {
              cx.moveTo(xq + 3, yy - 14);
              cx.quadraticCurveTo((x + xq) / 2, yy - 31, x - 3, yy - 14);
              cx.stroke();
              cx.fillStyle = "#fff";
              cx.font = `700 12px ${FONT}`;
              cx.fillText(e.st, (x + xq) / 2, yy - 30);
            }
          }
          cx.globalAlpha = 1;
        }
        if (e.bd || e.vb) {
          const s = e.bs ? e.bs[0] : e.n[0][0],
            y0 = y(s),
            w = Math.max(16, Math.min(e.d * px - 20, 90));
          cx.globalAlpha = p.x > b + e.d ? 0.35 : 1;
          cx.strokeStyle = cx.fillStyle = "#d7b56d";
          cx.lineWidth = 2.4;
          if (e.bd) {
            cx.beginPath();
            cx.moveTo(x + 14, y0);
            cx.quadraticCurveTo(x + 27, y0, x + 27, y0 - 17);
            cx.stroke();
            cx.beginPath();
            cx.moveTo(x + 22, y0 - 16);
            cx.lineTo(x + 32, y0 - 16);
            cx.lineTo(x + 27, y0 - 24);
            cx.fill();
            cx.font = `700 12px ${FONT}`;
            cx.fillText({ 1: "half", 2: "full", 3: "1½", 4: "2" }[e.bd] || "curl", x + 27, y0 - 31);
            if (e.rl) {
              cx.beginPath();
              cx.moveTo(x + 32, y0 - 16);
              cx.quadraticCurveTo(x + 44, y0 - 14, x + 44, y0);
              cx.stroke();
            }
          }
          if (e.vb) {
            const a0 = x + (e.rl ? 52 : e.bd ? 38 : 16);
            cx.beginPath();
            for (let i = 0; i <= w; i += 2) cx[i ? "lineTo" : "moveTo"](a0 + i, y0 - 13 + 3 * Math.sin(i * 0.75));
            cx.stroke();
          }
          cx.globalAlpha = 1;
        }
        // tapped with the picking hand
        if (e.st === "T") {
          cx.fillStyle = "#d7b56d";
          cx.font = `700 13px ${FONT}`;
          cx.fillText("T", x, y(e.n[0][0]) - 23);
        }
        if (e.pm) {
          const run = vw.ev[vw.ev.indexOf(e) - 1]?.pm;
          cx.fillStyle = "#a39d90";
          cx.font = `700 12px ${FONT}`;
          cx.fillText(run ? "–" : "PM", x, 201);
        }
        const yy = 217;
        cx.strokeStyle = "#fff";
        cx.lineWidth = 2.4;
        cx.beginPath();
        if (isB() && (e.st === "D" || e.st === "U")) {
          cx.fillStyle = "#fff";
          cx.font = `600 15px ${FONT}`;
          cx.fillText(e.st === "D" ? "i" : "m", x, yy);
        } else if (e.st === "D") {
          cx.moveTo(x - 6, yy + 7);
          cx.lineTo(x - 6, yy - 6);
          cx.lineTo(x + 6, yy - 6);
          cx.lineTo(x + 6, yy + 7);
          cx.stroke();
        } else if (e.st === "U") {
          cx.moveTo(x - 6, yy - 7);
          cx.lineTo(x, yy + 7);
          cx.lineTo(x + 6, yy - 7);
          cx.stroke();
        }
      }
    // the name of each part. The current one stays in sight until the next one pushes it out
    if (vw.lab?.length) {
      const top = cur.chords || backing(),
        l0 = Math.max(0, Math.floor(p.x / vw.len)),
        L_ = [l0 - 1, l0, l0 + 1]
          .filter((l) => l >= 0 && !(RP() && (p.i || 0) + l >= RP()))
          .flatMap((l) => vw.lab.map(([b, t]) => [Xx(b + l * vw.len), t]));
      cx.textAlign = "left";
      cx.font = `700 15px ${FONT}`;
      L_.forEach(([x, t], i) => {
        const nx = L_[i + 1]?.[0] ?? 1e9,
          tx = Math.min(Math.max(x + 5, 10), nx - cx.measureText(t).width - 16);
        if (!t || tx > Wd || nx < 0 || (top && turns() && tx < 90)) return;
        cx.fillStyle = x <= x0 + 1 ? "#f4efe2" : "#d7b56d";
        cx.fillText(t, tx, top ? 14 : 236);
      });
      cx.textAlign = "center";
    }
    cx.fillStyle = "#fff";
    cx.fillRect(x0 - 1, 22, 2, 178);
    // nothing to play for a while: say so, and for how long
    if (cur.song) {
      const at = Math.max(0, p.x),
        now = vw.ev.findLast((e) => e.b <= at),
        nx = vw.ev.find((e) => e.b > at),
        gap = (nx ? nx.b : vw.len) - at;
      if (gap > 4 && (!now || now.b + now.d <= at)) {
        cx.textAlign = "left";
        cx.fillStyle = "#cbc6bd";
        cx.font = `700 17px ${FONT}`;
        cx.fillText(`You come in after ${Math.ceil(gap / 4)} bars`, x0 + 18, 112);
        cx.textAlign = "center";
      }
    }
    // taking turns: say whose pass this is
    if (on && turns() && S.o.gtr && p.x >= 0) {
      cx.textAlign = "left";
      cx.fillStyle = p.i % 2 ? "#5ec2ab" : "#cbc6bd";
      cx.font = `700 16px ${FONT}`;
      cx.fillText(p.i % 2 ? "Your turn" : "Listen", 10, 14);
      cx.textAlign = "center";
    }
    PX = px;
    if (on && !held && p.x < from && p.cd) {
      cx.fillStyle = "#fff";
      cx.font = `700 54px ${FONT}`;
      cx.fillText(Math.min(4, Math.max(1, 5 - Math.ceil(from - p.x))), x0 / 2, 110);
    }
    if (cur.chords) {
      const g = on
          ? (sec[0] - 1) * 4 + Math.max(0, ((p.x % vw.len) + vw.len) % vw.len) * (p.cd ? 0 : 1)
          : (sec[0] - 1) * 4,
        n = Math.floor(g / cur.prog.cb) % cur.chords.length;
      if (n !== shown) {
        shown = n;
        const c = cur.chords[n];
        cur.map = c.n;
        cur.root = cur.prog.c[n].r;
        lit = "";
        neck();
        A("#cbx>div").forEach((x, i) => x.classList.toggle("on", i === n));
      }
    }
    if (cur.song) songNow(p.cd ? from : ((p.x % vw.len) + vw.len) % vw.len);
    const k = nowK.join();
    if (k !== lit) {
      lit.split(",").forEach((q) => NK[q] && NK[q].setAttribute("opacity", ".6"));
      nowK.forEach((q) => NK[q] && NK[q].setAttribute("opacity", "1"));
      lit = k;
    }
    if (on && S.mode === "path" && les?.go.t) {
      const t = `Play for ${les.go.t} minutes in total. So far: ${mm((S.p[les.id]?.s || 0) + Math.max(0, ac.currentTime - startT))}.`;
      if ($("pst").textContent !== t) $("pst").textContent = t;
    }
    if (wk) {
      const s = Math.max(0, wk.left()),
        t = `Drill ${wk.i + 1} of 4, ${mm(Math.ceil(s))} left`;
      if ($("wt").textContent !== t) $("wt").textContent = t;
    }
    raf = requestAnimationFrame(draw);
  }
  // ---- controls
  $("go").onclick = () => (on || pending ? stop() : start());
  $("wgo").onclick = workout;
  const setB = (x) => {
    const v = Math.max(30, Math.min(260, Math.round(x)));
    if (v === bpm) {
      paintB();
      return;
    }
    bpm = v;
    const o = S.d[cur.id] || { b: 0, h: [] };
    o.t = v;
    S.d[cur.id] = o;
    local();
    paintB();
    if (on && cur.song) {
      // songs change speed without stopping. What is already on its way still sounds
      slowest = Math.min(slowest, v);
      const t = ac.currentTime + 0.15,
        x = ((t - seg.t) * seg.b) / 60;
      if (!held && !fin) {
        // still counting in: keep the count and start from the same place
        if (ac.currentTime < startT) jump(from, (startT = Math.max(startT, t)));
        else jump(x, t);
      }
    } else if (on) {
      stop();
      $("rate").hidden = true;
      start();
    }
  };
  A("[data-b]").forEach((b) => (b.onclick = () => setB(bpm + +b.dataset.b)));
  const setGoal = (x) => {
    const v = Math.max(30, Math.min(260, Math.round(x))),
      g = v === cur.goal ? undefined : v;
    if (v === goalOf(cur)) return;
    // a step that is done stays done, even with a higher goal
    if (cur.step) pmark(les, { g, ...(pdone(les) ? { v: 1 } : {}) });
    else {
      S.d[cur.id] = { b: 0, h: [], ...S.d[cur.id], g };
      push("d-" + cur.id, S.d[cur.id]);
    }
    $("nextrow").hidden = !wk;
    paint();
    if (cur.step) pathUI();
  };
  $("goalr").onclick = () => {
    setGoal(cur.goal);
    $("goal").value = goalOf(cur);
  };
  // the two number boxes: the tempo, and the goal
  for (const [id, get, set] of [
    ["bpm", () => bpm, setB],
    ["goal", () => goalOf(cur), setGoal],
  ]) {
    const q = $(id),
      put = () => {
        const v = parseInt(q.value.replace(/\D/g, ""), 10);
        if (v) set(v);
        q.value = get();
      };
    q.onfocus = () => q.select();
    q.onblur = put;
    q.oninput = () => {
      const v = q.value.replace(/\D/g, "");
      if (v !== q.value) q.value = v;
    };
    q.onkeydown = (e) => {
      if (e.key === "Enter") q.blur();
      else if (e.key === "Escape") {
        q.value = get();
        q.blur();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        set((parseInt(q.value, 10) || get()) + (e.key === "ArrowUp" ? 1 : -1));
        q.value = get();
      }
    };
  }
  function tgs() {
    A(".tg").forEach((b) => b.setAttribute("aria-pressed", !!S.o[b.dataset.o]));
    $("loop").textContent = S.o.loop ? "Loop on" : "Loop off";
    $("loop").hidden = !!(cur.jam || wk || (cur.song && !whole()));
  }
  // ---- songs: the parts to pick from, the map of the song, the chords now and next, and the written tab
  const songSecs = () =>
    A("#secs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a === `${sec[0]},${sec[1]}`));
  const songUI = () => {
    const s = cur.song,
      bars = cur.len / 4,
      bt = (a, z, t) => `<button type="button" data-a="${a},${z}">${t}</button>`;
    root.dataset.part = s.me;
    A("#part button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === s.me));
    $("part").hidden = isB();
    $("secs").innerHTML = bt(1, bars, "Whole song") + s.names.map((x) => bt(x.b / 4 + 1, (x.b + x.len) / 4, x.name)).join("");
    $("ov").value = S.o.ov;
    songSecs();
    songTab();
  };
  const picS = (t) => (cur.song.me === "r" && cur.song.shapes[t] ? cbox({ t, n: cur.song.shapes[t] }) : "");
  let slid = false;
  const songNow = (x) => {
    const off = (sec[0] - 1) * 4,
      c = cur.prog.c,
      bar = Math.min(c.length - 1, Math.floor((off + x) / 4 + 1e-6));
    if (!slid && Math.abs($("seek").value - x) >= 0.5) $("seek").value = x;
    if (shown === bar) return;
    shown = bar;
    const end = off + vw.len,
      n = c.findIndex((q, i) => i > bar && i * 4 < end && q.t !== c[bar].t),
      say = cur.song.names.findLast((q) => q.b <= bar * 4),
      tm = (b) => mm((b * 4 * 60) / bpm);
    $("seek").max = vw.len - 1;
    $("seekt").textContent = `${say.name}, bar ${bar + 1} of ${c.length}`;
    $("seekm").textContent = `${tm(bar)} / ${tm(c.length)}`;
    $("seek").setAttribute("aria-valuetext", $("seekt").textContent);
    const card = (l, t) => `<div><small>${l}</small><b>${t}</b>${picS(t)}</div>`,
      nx = n < 0 ? (RP() ? null : c[off / 4].t) : c[n].t,
      h = card("Now", c[bar].t) + (nx && nx !== c[bar].t ? card("Next", nx) : "");
    if ($("now").innerHTML !== h) $("now").innerHTML = h;
    if (cur.song.me !== "r") {
      // while you rest, the neck already shows where the next section starts
      const own = (q) => cur.ev.filter((e) => e.b >= q.b && e.b < q.b + q.len),
        z = cur.song.names.find((q) => q.b >= say.b && own(q).length) || say,
        ns = own(z).flatMap((e) => e.n),
        key_ = z.b + "-" + S.o.left + S.o.names;
      if (ns.length && cur.lit !== key_) {
        cur.lit = key_;
        cur.map = cur.reach = ns;
        lit = "";
        neck();
      }
    }
  };
  // the same tab written out, one box a bar, each different section once
  const songTab = () => {
    if (!$("wtab").open) return ($("wt2").innerHTML = "");
    const nm = names(),
      seen = {};
    cur.song.names.forEach((z) => {
      const k = cur.song.secs.filter((q) => q.b >= z.b && q.b < z.b + z.len).map((q) => q.k).join();
      (seen[k] ??= { z, t: [] }).t.push(z.name);
    });
    $("wt2").innerHTML = Object.values(seen)
      .filter(({ z }) => cur.ev.some((e) => e.b >= z.b && e.b < z.b + z.len))
      .map(({ z, t }) => {
        let o = "";
        for (let b = z.b; b < z.b + z.len; b += 4) {
          const ev = cur.ev.filter((e) => e.b >= b - 1e-6 && e.b < b + 4 - 1e-6),
            g = [2, 3, 4, 6].find((g_) => ev.every((e) => Math.abs((e.b - b) * g_ - Math.round((e.b - b) * g_)) < 0.02)) || 4,
            rows = nm.map((x) => (b === z.b ? x.padEnd(2) : "") + "|");
          for (let i = 0; i < 4 * g; i++) {
            const e = ev.find((q) => Math.round((q.b - b) * g) === i),
              cell = nm.map((_, st) => {
                const q = e?.n.find((v) => v[0] === st);
                return q ? ({ H: "h", P: "p", T: "t" }[e.st] || "") + q[1] + (e.bd ? "b" : e.vb ? "~" : "") : "";
              }),
              w = Math.max(g > 3 ? 2 : 3, ...cell.map((v) => v.length + 1));
            cell.forEach((v, st) => (rows[st] += v.padEnd(w, "-")));
          }
          o += `<pre><b>${cur.prog.c[b / 4].t}</b>\n${[...rows].reverse().join("\n")}</pre>`;
        }
        return `<h4>${t.join(", ")}</h4><div class="bars">${o}</div>`;
      })
      .join("");
  };
  $("wtab").ontoggle = () => cur.song && songTab();
  const setSec = (a) => {
    sec = a;
    view();
    again();
  };
  $("secs").onclick = (e) => {
    const b = e.target.closest("[data-a]");
    if (b) setSec(b.dataset.a.split(",").map(Number));
  };
  const song = (id, part) => {
    if (part) S.sg.part = part;
    pick(songDrill(id, part));
  };
  $("part").onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (b && b.dataset.p !== cur.song.me) song(cur.song.id, b.dataset.p);
  };
  $("spd").onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (b) setB((cur.goal * b.dataset.p) / 100);
  };
  $("sgs").onclick = (e) => {
    const b = e.target.closest("[data-k]");
    if (b) {
      song(b.dataset.k);
      toTop();
    }
  };
  $("seek").oninput = (e) => {
    slid = true;
    seek(+e.target.value);
    slid = false;
  };
  $("ov").oninput = (e) => {
    S.o.ov = +e.target.value;
    if (obus) obus.gain.value = S.o.ov / 60;
    local();
  };
  // drag the tab to move through a song. It goes quiet while you hold it and carries on when you let go
  cv.addEventListener("pointerdown", (e) => {
    if (!cur.song || e.button || (on && ac.currentTime < startT)) return;
    from = on ? where() % vw.len : from;
    held = { x: e.clientX, at: from };
    cv.setPointerCapture(e.pointerId);
    if (on) hush();
  });
  cv.addEventListener("pointermove", (e) => {
    if (held) from = Math.max(0, Math.min(vw.len - 1, held.at - (e.clientX - held.x) / PX));
  });
  for (const t of ["pointerup", "pointercancel"])
    cv.addEventListener(t, () => {
      if (!held) return;
      held = null;
      seek(Math.round(from * 2) / 2);
    });
  A(".tg").forEach(
    (b) =>
      (b.onclick = () => {
        const o = b.dataset.o;
        S.o[o] = !S.o[o];
        // speeding up as you go only means something while it loops
        if (o === "climb" && S.o.climb) S.o.loop = true;
        if (o === "loop" && !S.o.loop) S.o.climb = false;
        local();
        tgs();
        if (o === "left" || o === "names") {
          neck();
          edNeck();
          if (o === "left" && cur.chords) {
            if (S.mode === "path") lesson(les);
            else chordsUI();
          }
        }
        if (o === "oth" && ac) ready();
        if (o === "loop" && cur.song) shown = -1;
        if ((o === "left" || o === "names") && cur.song) shown = -1;
        if (o === "bk") {
          A("[data-o=drum]").forEach((b) => (b.hidden = backing()));
          if (ac) ready();
        }
      }),
  );
  A(".vc").forEach(
    (b) =>
      (b.onclick = () => {
        if (cur.song) S.sg.v = { ...S.sg.v, [cur.song.id]: b.dataset.v };
        else S.o.voice = b.dataset.v;
        local();
        A(".vc").forEach((q) => q.setAttribute("aria-pressed", q === b));
        audio();
        ac.resume();
        prep([{ n: [[2, 2, 1]], st: "D" }]).then(() => {
          if (!on) note({ n: [[2, 2, 1]], st: "D" }, ac.currentTime + 0.03, 1.4);
        });
      }),
  );
  // one section open at a time, and the one just opened stays under the pointer when a longer one above it closes
  for (const id of ["plist", "prog", "lks"])
    $(id).addEventListener("click", (e) => {
      const s = e.target.closest("summary"),
        d = s && s.parentElement;
      if (!d || d.open) return;
      const y = s.getBoundingClientRect().top;
      $(id).querySelectorAll("details[open]").forEach((o) => (o.open = false));
      window.scrollBy({ top: s.getBoundingClientRect().top - y, behavior: "instant" });
    });
  $("opts").open = !!S.o.opts;
  $("opts").ontoggle = () => {
    S.o.opts = $("opts").open;
    local();
  };
  A("#rate button").forEach((b) => (b.onclick = () => rate(+b.dataset.r)));
  $("lks").onclick = (e) => {
    const b = e.target.closest("[data-k]");
    if (b) {
      pick(KL.find((d) => d.id === b.dataset.k));
      toTop();
    }
  };
  $("prog").onclick = (e) => {
    const b = e.target.closest("[data-d]");
    if (b) {
      pick(D[b.dataset.d]);
      toTop();
    }
  };
  document.addEventListener("pointerdown", (e) => $("setd").contains(e.target) || ($("setd").open = false), { signal });
  addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") $("setd").open = false;
      if (outside(e)) return;
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (e.target === $("bpm") || e.target === $("goal")) e.target.blur();
        if (!e.repeat) $("go").click();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        if (e.target === document.body) {
          e.preventDefault();
          setB(bpm + (e.key === "ArrowUp" ? 1 : -1));
        }
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && cur.song && e.target === document.body) {
        e.preventDefault();
        const x = where() % vw.len;
        seek(e.key === "ArrowRight" ? Math.floor(x / 4 + 1.001) * 4 : Math.ceil(x / 4 - (on ? 1.3 : 1.001)) * 4);
      }
    },
    { signal },
  );
  // a menu opened with the mouse lets go of the keyboard afterwards, so the space bar goes back to Start and Stop
  let tapped = null;
  root.addEventListener("pointerdown", (e) => (tapped = e.target.closest("select")), { signal });
  root.addEventListener(
    "change",
    (e) => {
      if (e.target === tapped) e.target.blur();
      tapped = null;
    },
    { signal },
  );
  addEventListener(
    "keyup",
    (e) => {
      if (outside(e)) return;
      if (e.code === "Space" && !typing(e)) e.preventDefault();
    },
    { signal },
  );
  // ---- section of a drill, scales, own tabs, instrument
  function view() {
    const a = (sec[0] - 1) * 4,
      z = Math.min(sec[1] * 4, Math.max(4, cur.len));
    vw = {
      len: z - a,
      ev: cur.ev
        .filter((e) => e.b >= a - 1e-6 && e.b < z - 1e-6)
        .map((e) => ({ ...e, b: e.b - a, d: Math.min(e.d, z - e.b) })),
      oth: cur.song?.others.filter((o) => o.b >= a - 1e-6 && o.b < z - 1e-6).map((o) => ({ ...o, b: o.b - a, d: Math.min(o.d, z - o.b) })),
      lab: (cur.lab || []).filter(([b], i, L) => b < z && (L[i + 1]?.[0] ?? 1e9) > a).map(([b, t]) => [Math.max(0, b - a), t]),
    };
    from = 0;
    held = null;
    shown = -1;
    const n = Math.max(1, Math.ceil(cur.len / 4)),
      op = (lo, v) =>
        [...Array(n)]
          .map((_, i) => i + 1)
          .filter((i) => i >= lo)
          .map((i) => `<option${i === v ? " selected" : ""}>${i}</option>`)
          .join("");
    $("secr").hidden = n < 2;
    $("s1").innerHTML = op(1, sec[0]);
    $("s2").innerHTML = op(sec[0], sec[1]);
  }
  const again = () => {
    tgs();
    if (cur.song) songSecs();
    if (on) {
      stop();
      from = 0;
      $("rate").hidden = true;
      start();
    }
  };
  $("rp").value = String(S.o.rep);
  $("rp").onchange = (e) => {
    S.o.rep = +e.target.value;
    local();
    again();
  };
  $("s1").onchange = (e) => {
    const a = +e.target.value;
    sec = [a, Math.max(a, sec[1])];
    view();
    again();
  };
  $("s2").onchange = (e) => {
    sec = [sec[0], +e.target.value];
    view();
    again();
  };
  const opt = (el, A_, v) => {
    el.innerHTML = A_.map(([k, t]) => `<option value="${k}">${t}</option>`).join("");
    el.value = v;
  };
  function scales(re) {
    const was = on,
      c = S.sc;
    opt(
      $("ck"),
      [...Array(12).keys()].map((k) => [k, key(c.s, k)]),
      c.k,
    );
    opt(
      $("cs"),
      Object.entries(SC).map(([k, v]) => [k, v[0]]),
      c.s,
    );
    opt($("cp"), Object.entries(PAT), c.pat);
    opt($("cn"), Object.entries(NPB), c.n);
    $("cn").disabled = c.pat === "jam";
    opt($("bs"), Object.entries(STY), style());
    opt(
      $("bp"),
      Object.entries(prSet()).map(([k, v]) => [k, v[0]]),
      prog().k,
    );
    $("bv").value = S.o.bv;
    const d = feel(scaleDrill(), scSty());
    $("pos").innerHTML = d.pl
      .map(
        (p) =>
          `<button type="button" data-p="${p.off}" aria-pressed="${p === d.P0}">${p.a}–${p.b}${p.off === 0 ? " (home)" : ""}</button>`,
      )
      .join("");
    local();
    const k = re && sec[1] * 4 <= d.len && (sec[1] - sec[0] + 1) * 4 < cur.len;
    pick(d, 0, k && !d.jam);
    if (was) start();
  }
  const setSc = (o) => {
    Object.assign(S.sc, o);
    scales();
  };
  $("ck").onchange = (e) => setSc({ k: +e.target.value });
  $("cs").onchange = (e) => setSc({ s: e.target.value, pr: "", sty: "" });
  $("cp").onchange = (e) => setSc({ pat: e.target.value });
  $("cn").onchange = (e) => setSc({ n: +e.target.value });
  $("bs").onchange = (e) => {
    (cur.chords ? setCh : setSc)({ sty: e.target.value });
  };
  $("bp").onchange = (e) => setSc({ pr: e.target.value });
  $("bv").oninput = (e) => {
    S.o.bv = +e.target.value;
    local();
    if (bbus) bbus.gain.value = S.o.bv / 120;
  };
  $("rk").onclick = () => {
    let k;
    do k = Math.floor(Math.random() * 12);
    while (k === S.sc.k);
    setSc({ k });
  };
  $("pos").onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (b) setSc({ p: +b.dataset.p });
  };
  function chordsUI() {
    const c = S.ch,
      was = on;
    opt(
      $("hs"),
      [...Object.entries(CS).map(([k, v]) => [k, v[0]]), ["own", "My own"]],
      CS[c.set] || c.set === "own" ? c.set : "first",
    );
    opt($("hp"), Object.entries(isB() ? BP : SP), c.pat);
    $("hpl").textContent = isB() ? "Play" : "Strum";
    $("hc").value = c.cb;
    const d = feel(chordDrill(), chSty());
    opt($("bs"), Object.entries(STY), "rock");
    $("bv").value = S.o.bv;
    local();
    shown = -1;
    pick(d);
    $("bs").value = style();
    const sl = slots();
    $("cbx").className = c.set === "own" ? "" : "pre";
    $("cbx").innerHTML = [0, 1, 2, 3, 4, 5, 6, 7]
      .filter((i) => i <= sl.length)
      .map((i) => {
        const x = d.chords?.[i];
        return `<div data-i="${i}"${x ? "" : ' class="em"'}>${x ? `<button type="button" class="dx" data-a="del" aria-label="Delete ${x.t}">×</button><b>${x.t}</b>${cbox(x, i)}` : '<b style="color:#cbc6bd">Empty</b>'}${x && x.own ? `<input data-k="own" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Chord ${i + 1} frets, lowest string first" value="${x.own}"><p class="er" hidden></p><button type="button" data-a="std">Use a standard shape</button>` : `<div class="row"><select data-k="r" aria-label="Chord ${i + 1} root">${x ? "" : '<option value="-1">None</option>'}${CR.map((n, k) => `<option value="${k}"${x && x.r === k ? " selected" : ""}>${n}</option>`).join("")}</select><select data-k="q" style="margin-top:0" aria-label="Chord ${i + 1} type"${x ? "" : " disabled"}>${CN.map(([k, v]) => `<option value="${k}"${x && x.q === k ? " selected" : ""}>${v}</option>`).join("")}</select></div>${x && !isB() ? `<select class="sh" data-k="v" aria-label="Chord ${i + 1} shape">${x.L.map((z, k) => `<option value="${k}"${k === x.k ? " selected" : ""}>${z.t}</option>`).join("")}<option value="own">Write my own</option></select>` : ""}${!x && !isB() ? '<button type="button" data-a="new">Write my own</button>' : ""}`}${x ? `<button type="button" data-a="rel">Related chords</button>` : ""}</div>`;
      })
      .join("");
    if (d.chords) nextUI(d);
    else {
      $("nxt").hidden = true;
    }
    relUI();
    if (was && d.chords) start();
  }
  const setCh = (o) => {
    Object.assign(S.ch, o);
    chordsUI();
  };
  $("hs").onchange = (e) => {
    relI = -1;
    setCh(
      e.target.value === "own" ? { sl: slots().map((x) => [...x]), set: "own" } : { set: e.target.value },
    );
  };
  $("hp").onchange = (e) => setCh({ pat: e.target.value });
  $("hc").onchange = (e) => setCh({ cb: +e.target.value });
  const edit = () => slots().map((x) => [...x]),
    frets = (c) => {
      const a = Array(NS).fill("x");
      c.n.forEach(([q, f]) => (a[q] = String(f)));
      return a.join(a.some((v) => v.length > 1) ? " " : "");
    };
  $("cbx").onchange = (e) => {
    const i = +e.target.closest("[data-i]").dataset.i,
      k = e.target.dataset.k,
      v = e.target.value,
      sl = edit();
    if (k === "own") {
      const z = readShape(v),
        p = e.target.parentElement.querySelector(".er");
      if (z.err) {
        p.textContent = z.err;
        p.hidden = false;
        return;
      }
      const w = nameShape(z.n);
      sl[i] = [w.r, CQ[w.q] ? w.q : FAM(w.q), 0, z.s];
      relI = i;
    } else if (k === "r") {
      if (+v < 0) sl.splice(i, 1);
      else if (i < sl.length) sl[i] = [+v, sl[i][1], 0];
      else sl.push([+v, "", 0]);
    } else if (k === "q") sl[i] = [sl[i][0], v, 0];
    else if (v === "own") sl[i][3] = frets(cur.chords[i]);
    else sl[i][2] = +v;
    setCh({ set: "own", sl });
    if (k === "v" && v === "own")
      A("#cbx [data-k=own]")
        .find((x) => +x.closest("[data-i]").dataset.i === i)
        ?.select();
  };
  $("cbx").onclick = (e) => {
    const a = e.target.dataset?.a;
    if (!a) return;
    const i = +e.target.closest("[data-i]").dataset.i,
      sl = edit();
    if (a === "rel") {
      relI = i;
      relUI(1);
      return;
    }
    if (a === "del") {
      sl.splice(i, 1);
      relI = relI === i ? -1 : relI > i ? relI - 1 : relI;
    } else if (a === "std")
      sl[i] = [sl[i][0], CN.some((q) => q[0] === sl[i][1]) ? sl[i][1] : FAM(sl[i][1]), 0];
    else if (a === "new") {
      sl.push([0, "", 0, "x32010"]);
      relI = sl.length - 1;
    }
    setCh({ set: "own", sl });
    if (a === "new") A("#cbx [data-k=own]").pop()?.select();
  };
  $("rel").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "relx") {
      relI = -1;
      relUI();
      return;
    }
    if (b.id === "rela") {
      const sl = edit();
      sl.push(relP.n ? [relP.r, FAM(relP.q), 0, frets(relP)] : [relP.r, relP.q, 0]);
      setCh({ set: "own", sl });
      return;
    }
    if (b.dataset.r === undefined) return;
    relP = relL[+b.dataset.r];
    A("#relg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    const n = relP.n || shapeOf(relP),
      c = cur.chords[relI];
    $("relp").hidden = false;
    $("relb").innerHTML = cbox({ t: relP.t, n });
    $("reli").textContent = relP.t;
    $("rels").textContent = relP.sh.length
      ? `Shares ${relP.sh.map((x) => CR[x]).join(", ")} with ${c.t}.`
      : `Shares no notes with ${c.t}.`;
    $("rela").disabled = cur.chords.length > 7;
    playTwo(c.n, n);
  };
  let NX = [];
  function nextUI(d) {
    const C = d.chords,
      z = nextChords(C);
    $("nxt").hidden = !z;
    if (!z) return;
    $("nk").textContent =
      `${C.length > 1 ? "Together, these sound like they’re in" : "Starting from this chord, the likely key is"} ${z.key}. Ideas to follow ${C[C.length - 1].t}:`;
    NX = [...z.safe, ...z.bold].map((o) => {
      return { ...o, own: !!o.n, n: o.n || shapeOf(o) };
    });
    $("ns").innerHTML = NX.map(
      (o, i) =>
        `<div data-x="${i}">${cbox({ t: o.t, n: o.n })}<b>${o.t}${o.out ? "<small>Surprising</small>" : ""}</b><p>${o.why}</p><div class="row"><button type="button" data-h="1">Hear it</button><button type="button" data-h="2"${C.length > 7 ? " disabled" : ""}>Add</button></div></div>`,
    ).join("");
  }
  $("ns").onclick = (e) => {
    const h = e.target.dataset?.h;
    if (!h) return;
    const o = NX[+e.target.closest("[data-x]").dataset.x];
    if (h === "2") {
      const sl = edit();
      sl.push(o.own ? [o.r, FAM(o.q), 0, frets(o)] : [o.r, o.q, 0]);
      setCh({ set: "own", sl });
      return;
    }
    playTwo(cur.chords[cur.chords.length - 1].n, o.n);
  };
  // ---- the path: one ordered route through everything. d = drill, s = scale, c = chords, t = minutes of free playing, x = just read and do
  const PATH = [
    [
      "Get set up",
      [
        [
          "hold",
          "Hold it and learn the screen",
          "Sit up, with the guitar’s waist on your thigh and the neck pointing slightly up. Your strumming arm rests over the top.",
          { x: 1 },
          [
            "Fretting fingers have numbers: index 1, middle 2, ring 3, pinky 4. This app colors them red, blue, yellow and green.",
            "The thickest string is at the bottom of the screen and the thinnest is at the top. It looks upside down at first. Every guitar tab is drawn this way.",
            "A number on a line means: press that string at that fret. A 0 means play the string without pressing anything.",
          ],
        ],
        [
          "tune",
          "Get in tune",
          "An out-of-tune guitar makes good playing sound wrong, so do this every time. Press Listen and play one string at a time, or tap a string and match it by ear.",
          { x: 1, tune: 1 },
          [
            "Go slowly. If you’re turning a lot and nothing changes, check you’ve got the right peg.",
            "Come up to the note from below. It stays in tune better.",
            "The Tuner button at the top of the page opens this any time.",
          ],
        ],
        [
          "open",
          "Pick the open strings",
          "Hold the pick between your thumb and the side of your index finger, with only the tip showing. Pick each string four times, then watch for the changes.",
          { d: "open", g: 60 },
          [
            "Play each note as it crosses the white line.",
            "Rest your picking hand lightly near the bridge.",
            "When you stop, tell the app how it went. It sets the next speed for you.",
          ],
        ],
        [
          "fret",
          "Press your first notes",
          "One finger for each fret, on one string. The order changes as you go. This is how your left hand learns where it lives.",
          { d: "walk1", g: 60 },
          [
            "Press just behind the metal fret, not on top of it.",
            "If it buzzes, move closer to the fret before you press harder.",
            "Sore fingertips are normal for the first few weeks. Short sessions, often, work best.",
          ],
        ],
        [
          "updown",
          "Down and up",
          "So far you’ve only picked down. Now play on the way back up too.",
          { d: "du1", g: 60 },
          ["Down on the beat, up in between.", "Small movements. The pick only needs to clear the string."],
        ],
      ],
    ],
    [
      "Your first chords",
      [
        [
          "em",
          "One chord: Em",
          "A chord is a few notes played together. Em takes two fingers and uses all six strings, so it’s the friendliest one there is.",
          { c: { sl: [[4, "m"]], pat: "one", pat2: "four", cb: 4 }, g: 60 },
          [
            "Copy the diagram: each dot is a finger, a circle means play the string open, and × means don’t play it.",
            "Curl your fingers so they don’t touch the strings next door.",
            "Pick the strings one at a time to find any that are dead, and fix that finger.",
          ],
        ],
        [
          "emam",
          "Two chords: Em and Am",
          "Changing chords is the real skill. Go slowly enough that you never have to stop.",
          {
            c: {
              sl: [
                [4, "m"],
                [9, "m"],
              ],
              pat: "one",
              cb: 8,
            },
            g: 70,
          },
          [
            "Middle and ring finger keep the same shape and move over one string together. Then the index joins.",
            "Use the empty beats to get your fingers there early.",
          ],
        ],
        [
          "strum4",
          "Four strums a bar",
          "Same two chords, with a steady strum on every beat.",
          {
            c: {
              sl: [
                [4, "m"],
                [9, "m"],
              ],
              pat: "four", pat2: "push",
              cb: 4,
            },
            g: 70,
          },
          [
            "Keep your arm moving, even when the change is messy.",
            "Late is worse than buzzy. Stay with the click.",
          ],
        ],
        [
          "dae",
          "Three more shapes: D, A, Em",
          "D uses only the top four strings. A squeezes three fingers into one fret.",
          {
            c: {
              sl: [
                [2, ""],
                [9, ""],
                [4, "m"],
              ],
              pat: "four", pat2: "push",
              cb: 4,
            },
            g: 60,
          },
          [
            "Pause on each new shape before you press Start and learn it by feel.",
            "For A, line up the fingers at a slant so they all fit.",
          ],
        ],
        [
          "band1",
          "Play with a band",
          "The same chords, now with drums and bass behind you. This is what it’s all for.",
          {
            c: {
              sl: [
                [2, ""],
                [9, ""],
                [4, "m"],
                [9, ""],
              ],
              pat: "four", pat2: "push",
              cb: 4,
              sty: "rock",
            },
            g: 80,
            band: 1,
          },
          [
            "Listen to the drums more than to yourself.",
            "If you get lost, skip a chord and catch the next one. Every band does that.",
          ],
        ],
      ],
    ],
    [
      "Make your hands agree",
      [
        [
          "four",
          "Four fingers, all strings",
          "Back to single notes. This is the warm-up you’ll use for years.",
          { d: "walk6", g: 75 },
          ["Keep your thumb behind the neck.", "Slow and clean beats fast and messy, always."],
        ],
        [
          "walkdu",
          "Walk with down-up picking",
          "Two notes to every beat, with both hands landing at the same instant.",
          { d: "du2", g: 70 },
          ["If notes sound clipped, your pick is arriving before your finger. Slow down."],
        ],
        [
          "pedal",
          "Your first riff",
          "One open string ringing under a small tune. A lot of rock is built exactly like this.",
          { d: "pedal", g: 75 },
          ["Let the open string ring all the way through.", "Turn on Distorted for this one."],
        ],
        [
          "l-hook",
          "Your first lick",
          "Enough exercises. Three notes, a band behind you, and it already sounds like a song.",
          { l: "lk-hook", g: 70, band: 1 },
          ["The gaps are part of the tune. Let the band fill them.", "When it feels easy, change the last note and see what happens."],
        ],
        [
          "spider",
          "The spider",
          "Up and back down, across every string. If you only do one warm-up a day, make it this.",
          { d: "spider", g: 70 },
          ["Look one string ahead.", "Keep unused fingers hovering close to the strings."],
        ],
        [
          "weak",
          "Wake up the pinky",
          "Your ring finger and pinky are weaker than the others. Two minutes here pays off everywhere.",
          { d: "weak", g: 65 },
          ["Stop and shake your hand out if your forearm burns."],
        ],
      ],
    ],
    [
      "Strum like you mean it",
      [
        [
          "eight",
          "Down-up strumming",
          "Your arm swings down and up without stopping, like a pendulum.",
          {
            c: {
              sl: [
                [4, "m"],
                [9, "m"],
              ],
              pat: "eight", pat2: "gap",
              cb: 4,
            },
            g: 70,
          },
          ["Up strums only need to catch the thinnest three or four strings.", "Loose wrist, light grip."],
        ],
        [
          "pattern",
          "The strum everyone uses",
          "Down, down-up, up-down-up. Learn it on one chord first.",
          { c: { sl: [[4, "m"]], pat: "folk", pat2: "gap", cb: 4 }, g: 70 },
          [
            "Your arm keeps swinging the whole time. On the gaps, it just misses the strings.",
            "Say it out loud: down, down-up, up-down-up.",
          ],
        ],
        [
          "gc",
          "Two big shapes: G and C",
          "With these two added, you can play a huge number of songs.",
          {
            c: {
              sl: [
                [7, ""],
                [0, ""],
              ],
              pat: "four",
              cb: 8,
            },
            g: 70,
          },
          [
            "Move the finger with the furthest to go first.",
            "On C, the thickest string stays silent. Let your thumb or a fingertip touch it.",
          ],
        ],
        [
          "camp",
          "The campfire four",
          "G, D, Em, C. Learn this loop well and you’ll keep meeting it.",
          {
            c: {
              sl: [
                [7, ""],
                [2, ""],
                [4, "m"],
                [0, ""],
              ],
              pat: "four", pat2: "push",
              cb: 4,
            },
            g: 80,
            band: 1,
          },
          ["Press Stop, do the hardest change by hand for a minute, then go back to the loop."],
        ],
        [
          "campstrum",
          "Put it all together",
          "The campfire four with the everyday strum. When this feels easy, you can play guitar.",
          {
            c: {
              sl: [
                [7, ""],
                [2, ""],
                [4, "m"],
                [0, ""],
              ],
              pat: "folk",
              cb: 4,
            },
            g: 85,
            band: 1,
          },
          ["It’s fine to lift off early on the last up strum. Everyone does, and it sounds natural."],
        ],
      ],
    ],
    [
      "Your first solo",
      [
        [
          "pent1",
          "The five-note shape",
          "This one pattern is behind most rock and blues solos. Learn it slowly, one note per beat.",
          { s: { s: "minp", k: 9, p: 0, pat: "ud", n: 1 }, g: 90 },
          [
            "Your index finger covers fret 5, your ring finger covers fret 7, and your pinky covers fret 8.",
            "The notes with a white ring are home. Solos like to end there.",
          ],
        ],
        [
          "pent2",
          "Twice as many notes",
          "Same shape, two notes a beat, down-up picking.",
          { s: { s: "minp", k: 9, p: 0, pat: "mix", n: 2 }, g: 75 },
          ["Try it with your eyes closed once you know it."],
        ],
        [
          "l-qa",
          "Say something",
          "The same shape, used to talk instead of climb. One bar asks, the next one answers.",
          { l: "lk-qa", g: 75, band: 1 },
          ["Long, short, long, short. Let it swing.", "Play the question louder and the answer softer."],
        ],
        [
          "slur",
          "Notes you don’t pick",
          "Hammer a finger down, or flick one off, and the string sounds without the pick. This is what makes solos flow.",
          { d: "slur", g: 70 },
          [
            "The curved lines on the tab show them: H for hammer-on, P for pull-off.",
            "Aim for every note to be equally loud.",
          ],
        ],
        [
          "blues",
          "Add the blues note",
          "One extra note turns the shape bluesy. Pass through it, don’t stop on it.",
          { s: { s: "blues", k: 9, p: 0, pat: "mix", n: 2 }, g: 75 },
          ["The new note is on fret 6 of the A string, and on fret 8 of the G string."],
        ],
        [
          "l-bend",
          "Bend a note",
          "Push the string and the note climbs. It’s the most human sound a guitar makes.",
          { l: "lk-bend", g: 70, band: 1 },
          ["“Full” means push until it sounds like the note two frets higher. Play fret 9 first to hear the target.", "Put your index and middle finger behind the ring finger and push with all three."],
        ],
        [
          "jam1",
          "Make something up",
          "No tab this time. The band plays and you choose the notes.",
          { t: 3, s: { s: "minp", k: 9, p: 0, pat: "jam", n: 2, pr: "rock", sty: "rock" }, bpm: 85, band: 1 },
          [
            "Use only three notes at first. Leave gaps.",
            "Play a short idea, then play it again. Repeating it makes it sound deliberate.",
            "Anything in the shape works, so you can’t get it badly wrong.",
          ],
        ],
      ],
    ],
    [
      "Rock rhythm",
      [
        [
          "pow1",
          "Power chords",
          "Two or three strings and one movable shape. The core of rock, punk and metal.",
          {
            c: {
              sl: [
                [9, "5"],
                [2, "5", 0],
              ],
              pat: "four", pat2: "eight",
              cb: 4,
            },
            g: 80,
          },
          [
            "Strum only the strings you’re holding.",
            "Let the underside of your index finger rest on the thinner strings to keep them quiet.",
            "Choose the Distorted sound.",
          ],
        ],
        [
          "powslide",
          "Slide them around",
          "Don’t let go between chords. Loosen, slide, press.",
          { d: "power", g: 80 },
          ["Your hand keeps exactly the same shape the whole time."],
        ],
        [
          "powband",
          "Power chords with the band",
          "Steady down-ups, right on top of the drums.",
          {
            c: {
              sl: [
                [9, "5"],
                [0, "5"],
                [7, "5"],
                [2, "5"],
              ],
              pat: "eight", pat2: "stab",
              cb: 4,
              sty: "rock",
            },
            g: 90,
            band: 1,
          },
          ["Rest the side of your picking hand on the strings by the bridge for a tighter, chunkier sound."],
        ],
        [
          "l-low",
          "Basement riff",
          "A low, funky riff with a hole in the middle. Lock in with the drums.",
          { l: "lk-low", g: 70, band: 1 },
          ["Stop the strings dead in the gaps with the side of your picking hand.", "Tap your foot on the beat. Most of the notes fall between the taps."],
        ],
        [
          "gallop",
          "The gallop",
          "One long, two short. This rhythm is half of heavy metal.",
          { d: "gallop", g: 75 },
          ["Down, down, up."],
        ],
        [
          "write",
          "Write your own riff",
          "Tap notes on the neck to build a riff, save it, and practice it like any other drill.",
          { x: 1, go: "mine", lab: "Open My tabs" },
          [
            "Start with four notes. Loop them, then change one.",
            "Bad riffs are how you get to good ones. Write three.",
          ],
        ],
      ],
    ],
    [
      "Barre chords",
      [
        [
          "f",
          "The wall: F",
          "One finger holds down every string. Everyone finds this hard. It isn’t you.",
          { c: { sl: [[5, "", 0]], pat: "one", pat2: "two", cb: 4 }, g: 60 },
          [
            "Roll your index finger slightly onto its side, where it’s bonier.",
            "Pull back with your arm instead of squeezing with your thumb.",
            "If it’s hopeless today, spend two minutes on it and move on. It comes after a couple of weeks of short tries.",
          ],
        ],
        [
          "barremove",
          "One shape, every chord",
          "Slide the F shape up: fret 3 is G, fret 5 is A. One shape now gives you twelve chords.",
          {
            c: {
              sl: [
                [5, "", 0],
                [7, "", 1],
                [9, "", 1],
                [7, "", 1],
              ],
              pat: "four",
              cb: 4,
            },
            g: 65,
          },
          ["Higher up the neck it gets easier to press.", "Relax your hand while you slide."],
        ],
        [
          "pop",
          "F inside a real loop",
          "C, G, Am, F. Getting into F on time is the whole exercise.",
          {
            c: {
              sl: [
                [0, ""],
                [7, ""],
                [9, "m"],
                [5, ""],
              ],
              pat: "four", pat2: "gap",
              cb: 4,
            },
            g: 75,
            band: 1,
          },
          ["Start moving to F half a beat early."],
        ],
        [
          "bm",
          "The other barre: Bm",
          "The same idea with the Am shape. It starts on the A string.",
          {
            c: {
              sl: [
                [11, "m", 0],
                [7, ""],
                [2, ""],
                [9, ""],
              ],
              pat: "four",
              cb: 4,
            },
            g: 75,
            band: 1,
          },
          ["Lay the index finger first, then add the other three."],
        ],
        [
          "blues7",
          "Play the blues",
          "Seventh chords and a shuffle beat. Add these and you can sit in at any blues jam.",
          {
            c: {
              sl: [
                [9, "7"],
                [2, "7"],
                [9, "7"],
                [4, "7"],
              ],
              pat: "four", pat2: "gap",
              cb: 4,
              sty: "shuf",
            },
            g: 90,
            band: 1,
          },
          ["Lean back on the beat a little. The blues is never in a hurry."],
        ],
      ],
    ],
    [
      "Open up the whole neck",
      [
        [
          "box2",
          "The shape next door",
          "The same five notes, one position higher. Now your solos have somewhere to go.",
          { s: { s: "minp", k: 9, p: 3, pat: "mix", n: 2 }, g: 80 },
          ["The top half of the old shape is the bottom half of this one."],
        ],
        [
          "box5",
          "The shape below",
          "And the neighbour on the other side.",
          { s: { s: "minp", k: 9, p: 10, pat: "mix", n: 2 }, g: 80 },
          ["Play the home shape, then this one, then home again."],
        ],
        [
          "major",
          "The major scale",
          "Bright and tuneful. Most melodies you can hum come from this one.",
          { s: { s: "major", k: 9, p: 0, pat: "mix", n: 2 }, g: 80 },
          ["All four fingers get a job here. Your index finger stays on fret 4."],
        ],
        [
          "threes",
          "Climb in threes",
          "Running straight up and down sounds like practice. Patterns sound like music.",
          { s: { s: "minp", k: 9, p: 0, pat: "three", n: 3 }, g: 70 },
          ["Three up, step back, three up. Learn it without the click first."],
        ],
        [
          "newkey",
          "Same shape, new key",
          "Everything you know, moved to C, up at fret 8.",
          { s: { s: "minp", k: 0, p: 0, pat: "mix", n: 2 }, g: 80 },
          [
            "Nothing changes except where your hand starts.",
            "When this is easy, open Scales and press Random key.",
          ],
        ],
        [
          "l-double",
          "Sunday double stops",
          "Two strings at a time, moving along the neck with the chords.",
          { l: "lk-double", g: 70, band: 1 },
          ["Press both notes before you pick.", "Only two shapes: flat across one fret, or one fret apart."],
        ],
        [
          "jam2",
          "Jam in a major key",
          "A brighter band. Use the major five-note shape and look for tunes, not speed.",
          { t: 4, s: { s: "majp", k: 7, p: 0, pat: "jam", n: 2, pr: "pop", sty: "rock" }, bpm: 90, band: 1 },
          [
            "Hum something first, then find it on the neck.",
            "Try to land on a ringed note when the first chord comes back.",
          ],
        ],
      ],
    ],
    [
      "Speed and polish",
      [
        [
          "burst",
          "Fast in small doses",
          "Four quick notes, then rest. You already have the speed. This teaches you to relax into it.",
          { d: "burst", g: 75 },
          ["Completely let go on the long note."],
        ],
        [
          "spider16",
          "The spider at double speed",
          "Four notes to every beat.",
          { d: "spider16", g: 70 },
          ["Smaller movements, not harder ones."],
        ],
        [
          "fours",
          "Lead runs in fours",
          "The classic fast solo run.",
          { d: "fours", g: 70 },
          ["Accent the first note of each four."],
        ],
        [
          "fast2",
          "Quick changes",
          "Two beats per chord, everyday strum. This is where songs live.",
          {
            c: {
              sl: [
                [7, ""],
                [2, ""],
                [4, "m"],
                [0, ""],
              ],
              pat: "folk", pat2: "gap",
              cb: 2,
            },
            g: 75,
            band: 1,
          },
          ["Think one chord ahead the whole time."],
        ],
        [
          "l-machine",
          "Round and round",
          "Speed with a point to it: three spinning notes, then one big bend.",
          { l: "lk-machine", g: 85, band: 1 },
          ["Lay your index finger flat across both strings and leave it there.", "The bend is the punchline."],
        ],
        [
          "broken",
          "Pick through chords",
          "Hold a shape and pick it one string at a time.",
          { d: "broken", g: 95 },
          ["Let everything ring together."],
        ],
        [
          "three",
          "Three notes on every string",
          "The wide shape behind really fast playing.",
          { d: "three", g: 85 },
          ["Let your thumb slide lower behind the neck so your fingers can reach."],
        ],
      ],
    ],
    [
      "A taste of jazz",
      [
        ["jz1", "Three-note chords", "Jazz chords look scary on paper. These use three fingers, and your hand barely moves.", { l: "jz-shells", g: 90, band: 1 }, ["Four soft, short strums a bar at first. Then one long, one short, and wait."]],
        ["jz2", "Spell it out", "A line where every note belongs to the chord behind it. Notes go in pairs now: long, short.", { l: "jz-spell", g: 80, band: 1 }, ["That long, short feel is called swing. Copy the ride cymbal."]],
        ["jz3", "Circle the note", "One above, one below, then the one you meant. Suddenly it sounds like jazz.", { l: "jz-circle", g: 70, band: 1 }, ["Lean on the notes that fall on the beat, and throw the others away."]],
        ["jz4", "Beach chair", "A bossa nova with rich chords. No pick, no hurry.", { l: "jz-bossa", g: 90, band: 1 }, ["Your thumb keeps time. The fingers land in between."]],
        ["jz5", "Corner table", "A whole twelve-bar jazz tune, start to finish.", { l: "jz-corner", g: 100, band: 1 }, ["Most phrases start just after the beat. Breathe in on beat 1."]],
        ["jz6", "Two in the morning", "The tune and the chords at once, on one guitar.", { l: "jz-twoam", g: 60, band: 1 }, ["The tune is always the highest note. Play it a little louder than the rest."]],
      ],
    ],
    [
      "Hero",
      [
        [
          "arp",
          "Arpeggios",
          "Chords, played one note at a time, right across the neck.",
          { d: "arpmin", g: 100 },
          ["Lift each finger as you leave it, so notes don’t blur."],
        ],
        [
          "sweep",
          "The sweep",
          "One smooth push of the pick through several strings.",
          { d: "sweep", g: 75 },
          ["Let the pick fall through the strings. Don’t pick them separately."],
        ],
        [
          "trem",
          "Tremolo",
          "A tune played with picking so fast it sounds sustained.",
          { d: "tremolo", g: 75 },
          ["Tiny strokes from a loose wrist."],
        ],
        [
          "sweep5",
          "The big sweep",
          "Five strings down and back in one breath. The show-off move.",
          { d: "sweep5", g: 70 },
          ["Only one string sounds at a time."],
        ],
        [
          "l-follow",
          "Follow the chords",
          "Arpeggios put to work. Every bar lands on notes from the chord behind it.",
          { l: "lk-follow", g: 80, band: 1 },
          ["Stop on any bar and strum the chord. You’ll hear that the lick is the chord."],
        ],
        [
          "song",
          "Write a song",
          "Build a chord loop of your own. Start with one chord you like, then use “What could come next?” to find the rest.",
          { x: 1, go: "chord", lab: "Open Chords" },
          [
            "Four chords is plenty for a verse. Pick a different four for the chorus.",
            "Use at least one chord marked Surprising.",
          ],
        ],
        [
          "hero",
          "Take the solo",
          "Ten minutes with the band, anywhere on the neck. Use everything: slides, hammer-ons, runs, and silence.",
          {
            t: 10,
            s: { s: "blues", k: 9, p: 0, pat: "jam", n: 2, pr: "twelve", sty: "shuf" },
            bpm: 95,
            band: 1,
          },
          [
            "Tell a story. Start small, build up, then finish at home.",
            "Record yourself on your phone. Then go and find other people to play with. That’s the next level.",
          ],
        ],
      ],
    ],
  ];
  // the same idea for bass, ending with a groove and a solo of your own
  const PATHB = [
    [
      "Get set up",
      [
        ["b-hold", "Hold it and learn the screen", "Sit up, with the neck pointing slightly up. Your plucking arm rests over the top, and your thumb rests on a pickup or on the thickest string.", { x: 1 }, ["Fretting fingers have numbers: index 1, middle 2, ring 3, pinky 4. This app colors them red, blue, yellow and green.", "The thickest string is at the bottom of the screen and the thinnest is at the top. It looks upside down at first. Every bass tab is drawn this way.", "A number on a line means: press that string at that fret. A 0 means play the string without pressing anything."]],
        ["b-tune", "Get in tune", "Do this every time. Press Listen and play one string at a time, or tap a string and match it by ear.", { x: 1, tune: 1 }, ["Come up to the note from below. It stays in tune better.", "Low notes are hard to hear. If you’re tuning by ear, play each string at fret 12 and match that."]],
        ["b-pluck", "Pluck the open strings", "Two fingers take turns: index, middle, index, middle. Pull across the string and let the finger rest on the next one down.", { d: "b-open", g: 60 }, ["Under the tab, i is index and m is middle.", "Play each note as it crosses the white line.", "When you stop, tell the app how it went. It sets the next speed for you."]],
        ["b-fret", "Press your first notes", "One finger for each fret, on one string. The order changes as you go.", { d: "b-walk", g: 60 }, ["Press just behind the metal fret, not on top of it.", "The frets are wide down low. Let your thumb slide along behind the neck so your hand can follow."]],
        ["b-steady", "Steady eighths", "Two notes to every beat, and the two fingers never stop swapping.", { d: "b-alt", g: 70 }, ["Same finger order even when you change string.", "Aim for every note to be as loud as the last."]],
      ],
    ],
    [
      "Your first bass lines",
      [
        ["b-onenote", "One note, right on time", "The whole job in one note. First on every beat, then twice as often.", { c: { sl: [[9, "m"]], pat: "four", pat2: "eight", cb: 4 }, g: 75 }, ["Listen for the click to disappear behind your note. That means you’re on it."]],
        ["b-follow", "Follow the chords", "Am, F, C, G, one note each. Now the band needs you.", { c: { sl: [[9, "m"], [5, ""], [0, ""], [7, ""]], pat: "four", cb: 4, sty: "rock" }, g: 80, band: 1 }, ["Look at the next root before you get there.", "Lock in with the kick drum. It’s your partner."]],
        ["b-gap", "Leave a gap", "Your first real groove. Two notes, a breath, two notes to the next chord.", { l: "lk-b-space", g: 80, band: 1 }, ["Stop the note on purpose. Silence is half of a groove."]],
        ["b-hold-down", "Hold down the verse", "Eight steady notes a chord, then you walk into each new one.", { d: "b-roots", g: 85 }, ["Every note the same length and the same volume."]],
        ["b-drive", "Drive the band", "Steady eighths under four chords. A lot of rock bass is exactly this.", { c: { sl: [[9, "m"], [5, ""], [0, ""], [7, ""]], pat: "eight", cb: 4, sty: "rock" }, g: 95, band: 1 }, ["If your arm gets tired, you’re plucking too hard. Turn up and play softer."]],
      ],
    ],
    [
      "Make your hands agree",
      [
        ["b-fourfour", "Four fingers, four strings", "The warm-up you’ll use for years.", { d: "b-four", g: 75 }, ["Slow and clean beats fast and messy, always."]],
        ["b-spid", "The spider", "Up, down, across, and off up the neck.", { d: "b-spider", g: 70 }, ["Look one string ahead."]],
        ["b-hook", "Hammered hook", "Two hammer-ons and an open string. Heavy without being hard.", { l: "lk-b-hook", g: 80, band: 1 }, ["Mute the open strings with your palm in the gap."]],
        ["b-mix", "Swapped fingers", "The order keeps changing, so your hands have to listen.", { d: "b-swap", g: 65 }, ["The next order is written under the tab before it arrives."]],
      ],
    ],
    [
      "Shapes that work everywhere",
      [
        ["b-octa", "Octaves", "Two strings up, two frets up. The same shape for every note there is.", { d: "b-oct", g: 80 }, ["Rest your index finger lightly on the string in between to keep it quiet."]],
        ["b-rfo", "Root, fifth, octave", "Three notes that fit any major or minor chord.", { d: "b-fifth", g: 85 }, ["Keep the shape and move your whole hand."]],
        ["b-slow", "Slow dance", "The same three notes, played like a love song.", { l: "lk-b-fifths", g: 75, band: 1 }, ["Let the high note sing before you move."]],
        ["b-country", "Root and fifth with the band", "Low, high, low, high. Simple, and people will dance.", { c: { sl: [[7, ""], [0, ""], [2, ""], [7, ""]], pat: "folk", cb: 4, sty: "rock" }, g: 90, band: 1 }, ["The root goes on beats 1 and 3. Lean on those."]],
      ],
    ],
    [
      "Your first solo",
      [
        ["b-five", "The five-note shape", "This one pattern is behind most rock and blues bass. Slowly at first, one note per beat.", { s: { s: "minp", k: 9, p: 0, pat: "ud", n: 1 }, g: 90 }, ["Index covers fret 5, ring covers 7, pinky covers 8.", "The notes with a white ring are home."]],
        ["b-fiveways", "Four ways through it", "Up and down sounds like practice. This ends as a groove.", { d: "b-pent", g: 75 }, ["Try it with your eyes closed once you know it."]],
        ["b-tumble", "Tumble home", "A groove with a quick run back to the root. That’s called a fill.", { l: "lk-b-fill", g: 65, band: 1 }, ["Land on the low A exactly on time. If the run makes you late, slow down."]],
        ["b-blue", "Add the blues note", "One extra note turns the shape bluesy. Pass through it, don’t stop on it.", { s: { s: "blues", k: 9, p: 0, pat: "mix", n: 2 }, g: 75 }, ["It sits between fret 5 and fret 7 on the A string."]],
        ["b-jam", "Make something up", "No tab this time. The band plays and you choose the notes.", { t: 3, s: { s: "minp", k: 9, p: 0, pat: "jam", n: 2, pr: "rock", sty: "rock" }, bpm: 85, band: 1 }, ["Start with the root and one other note. Leave gaps.", "Find something you like, then keep playing it. That’s a bass line."]],
      ],
    ],
    [
      "Groove",
      [
        ["b-slurs", "Notes you don’t pluck", "Hammer a finger down, or flick one off, and the string sounds by itself.", { d: "b-slur", g: 70 }, ["Bass strings are heavy. Hammer from the knuckle."]],
        ["b-bounce", "Octave bounce", "Low note, high note, and a cheeky answer. It’s funk.", { l: "lk-b-bounce", g: 70, band: 1 }, ["Keep the high notes short, like a tap on the shoulder."]],
        ["b-gal", "The gallop", "One long, two short. Half of heavy metal runs on this.", { d: "b-gallop", g: 80 }, ["Play lightly. Speed comes from less force."]],
        ["b-write", "Write your own groove", "Tap notes on the neck to build a line, save it, and practice it like any other drill.", { x: 1, go: "mine", lab: "Open My tabs" }, ["Start with three notes and a rest. Loop it, then change one thing.", "If you can hum it, it’s good."]],
      ],
    ],
    [
      "Walk",
      [
        ["b-maj", "The major scale", "One octave, four fingers, four patterns.", { d: "b-major", g: 80 }, ["Your index finger owns fret 4 for the whole scale."]],
        ["b-chordtones", "The notes inside the chords", "Am, F, C, G, spelled out. These are the notes to reach for in your own lines.", { d: "b-arp", g: 90 }, ["Say the chord name as you land on each root."]],
        ["b-wink", "Walk with a wink", "A blues walk that skips just before each change.", { l: "lk-b-walk", g: 90, band: 1 }, ["Steady on the beat, lazy on the skip."]],
        ["b-walking", "The walking line", "One note a beat, always stepping towards the next chord.", { d: "b-walkln", g: 105 }, ["Lean into beats 2 and 4."]],
        ["b-blueswalk", "Walk the blues", "Climb the chord, one note a beat, with the band behind you.", { c: { sl: [[9, "7"], [2, "7"], [9, "7"], [4, "7"]], pat: "pick", cb: 4, sty: "shuf" }, g: 100, band: 1 }, ["Once it’s easy, change the last note of a bar so it leads into the next chord."]],
      ],
    ],
    [
      "Speed and polish",
      [
        ["b-bursts", "Fast in small doses", "Four quick notes, then rest. The bursts get longer.", { d: "b-burst", g: 65 }, ["Completely let go on the long note."]],
        ["b-spid16", "The spider at double speed", "Four notes to every beat, and it won’t sit still.", { d: "b-spider16", g: 60 }, ["Smaller movements, not harder ones."]],
        ["b-runs", "Runs in fours", "The classic fast fill, with pull-offs to help you out.", { d: "b-fours", g: 60 }, ["Accent the first note of each four."]],
      ],
    ],
    [
      "A taste of jazz",
      [
        ["b-jz1", "Two to the bar", "Root, then fifth, long and warm.", { l: "jz-b-two", g: 105, band: 1 }, ["Hold each note right up to the next one."]],
        ["b-jz2", "Walk the two, five, one", "The most common chords in jazz, one note a beat.", { l: "jz-b-walk", g: 105, band: 1 }, ["The last note of most bars is one fret from the next root. That’s the whole trick."]],
        ["b-jz3", "Bossa pulse", "Two notes a chord, and a whole beach.", { l: "jz-b-bossa", g: 100, band: 1 }, ["Straight, not swung, and never loud."]],
        ["b-jz4", "Walk a jazz blues", "Twelve bars that will get you into any jam session.", { l: "jz-b-blues", g: 110, band: 1 }, ["Learn it four bars at a time."]],
      ],
    ],
    [
      "Take the lead",
      [
        ["b-study", "Pocket study", "A whole tune’s worth of bass, from groove to finish.", { d: "b-pocket", g: 65 }, ["Learn it two bars at a time.", "Keep the short notes short. The gaps are what makes it bounce."]],
        ["b-jam2", "Jam in a major key", "A brighter band. Look for a line you could sing.", { t: 4, s: { s: "majp", k: 7, p: 0, pat: "jam", n: 2, pr: "pop", sty: "rock" }, bpm: 90, band: 1 }, ["Root on the first beat of each chord, then wander.", "Come home before the chord changes."]],
        ["b-song", "Write a song", "Build a chord loop of your own, then find the bass line that makes it move.", { x: 1, go: "chord", lab: "Open Chords" }, ["Try staying on one note while the chords change above you. It’s a classic trick."]],
        ["b-hero", "Hold the room", "Ten minutes with a blues band. Groove for most of it, then step out and take a solo.", { t: 10, s: { s: "blues", k: 9, p: 0, pat: "jam", n: 2, pr: "twelve", sty: "shuf" }, bpm: 95, band: 1 }, ["If the groove stops when you solo, play less.", "Record yourself on your phone. Then find a drummer."]],
      ],
    ],
  ];
  // the path follows the instrument; mode() keeps LS in step
  // the steps in more.js go right after the one they name
  for (const [P_, M] of [[PATH, moreSteps.guitar], [PATHB, moreSteps.bass]])
    for (const [after, ...step] of M) {
      const A_ = P_.find(([, a]) => a.some((x) => x[0] === after))[1];
      A_.splice(A_.findIndex((x) => x[0] === after) + 1, 0, step);
    }
  const steps = (P_) =>
      P_.flatMap(([st, A_], si) => A_.map(([id, t, w, go, tips]) => ({ id, t, w, go, tips, st, si }))),
    ROUTE = { guitar: PATH, bass: PATHB },
    LSS = { guitar: steps(PATH), bass: steps(PATHB) };
  let LS = LSS[S.o.inst];
  const stepGoal = (l) => S.p[l.id]?.g || l.go.g,
    pdone = (l) => !!S.p[l.id]?.v || ((l.go.d || l.go.l) && (S.d[l.go.d || l.go.l]?.b || 0) >= stepGoal(l)) || false,
    pnext = () => LS.find((l) => !pdone(l)) || LS[LS.length - 1];
  let les = null;
  const lessonDrill = (l) => {
    const g = l.go,
      n = LS.indexOf(l),
      base = {
        step: l.id,
        name: l.t,
        sub: `Step ${n + 1}: ${l.st}`,
        desc: l.w,
        tips: l.tips,
        nobk: !g.band,
      };
    if (g.s) {
      S.sc = { pr: "", sty: "", ...g.s };
      const d = feel(scaleDrill(), scSty());
      return { ...d, ...base, start: g.bpm || Math.max(40, Math.round((g.g * 0.7) / 5) * 5), goal: g.g || 0 };
    }
    if (g.c) {
      S.ch = { set: "own", sty: "", ...g.c };
      const d = feel(chordDrill(), chSty());
      return { ...d, ...base, start: Math.max(40, Math.round((g.g * 0.7) / 5) * 5), goal: g.g };
    }
    if (g.l)
      return {
        ...KL.find((d) => d.id === g.l),
        ...base,
        start: Math.max(40, Math.round((g.g * 0.7) / 5) * 5),
        goal: g.g,
      };
    if (g.d) {
      const d = allDrills().find((a) => a[0] === g.d);
      return {
        id: g.d,
        ...d[3],
        ...base,
        ton: TON.has(g.d),
        start: Math.max(40, Math.round((g.g * 0.7) / 5) * 5),
        goal: g.g,
      };
    }
    return { id: "read", ev: [], len: 4, min: 1, start: 60, goal: 0, ...base, read: 1 };
  };
  const pmark = (l, v) => {
    S.p[l.id] = { ...(S.p[l.id] || {}), ...v };
    push("p-" + l.id, S.p[l.id]);
  };
  // ---- chords related to one chord: its key, the same root in other colors, borrowed chords, and the next best key
  let relI = -1,
    relL = [],
    relP = null;
  const relOf = (c) => {
    const T = [...new Set(c.iv.map((x) => pc(c.r + x)))],
      N = nextChords([c]),
      { k, md } = N.K,
      mkc = (r, q) => ({ r, q, t: cname(r, q), sh: CQ[q].map((x) => pc(r + x)).filter((x) => T.includes(x)) }),
      sh = (o) => ({ ...o, sh: [...new Set((o.n ? nameShape(o.n).iv : CQ[o.q]).map((x) => pc(o.r + x)))].filter((x) => T.includes(x)) }),
      G = [[`Fits right in: ${N.key}`, N.all.filter((o) => !o.out).map(sh)]];
    // the same root, without turning a minor chord major or the other way round
    const third = bare(c.iv) ? null : isMin(c.q) ? 3 : 4;
    G.push([
      `${CR[c.r]} in other colors`,
      ["", "m", "7", "m7", "maj7", "sus2", "sus4", "5"]
        .filter((q) => q !== c.q && (bare(CQ[q]) || !third || CQ[q].includes(third)))
        .filter((q) => !dom(CQ[q]) || dom(c.iv))
        .filter((q) => q !== "maj7" || !dom(c.iv))
        .map((q) => mkc(c.r, q)),
    ]);
    G.push(["Outside the key, for a surprise", N.all.filter((o) => o.out).map(sh)]);
    // another key that holds every note of the chord, nearest first: only the chords that are new
    const inK = (j) => T.every((x) => [0, 2, 4, 5, 7, 9, 11].includes(pc(x - j))),
      home = md === "maj" ? k : pc(k + 3),
      alt = [7, 5, 2, 10].map((d) => pc(home + d)).find(inK);
    if (alt !== undefined) {
      const had = new Set(G[0][1].map((o) => o.r + FAM(o.q)));
      G.push([
        `If you hear it in ${KN.maj[alt]} major or ${KN.min[pc(alt + 9)]} minor instead`,
        DEG.maj
          .map(([d, q]) => [pc(alt + d), q])
          .filter(([r, q]) => r !== c.r && !had.has(r + q))
          .map(([r, q]) => {
            const V_ = rich(c) ? voicing(c, r, q, { k: alt, md: "maj" }) : null;
            return sh(V_ ? { r, q, t: V_.t, n: V_.n } : { r, q, t: cname(r, q) });
          }),
      ]);
    }
    return { G: G.filter((g) => g[1].length), full: inK(home) };
  };
  function relUI(go) {
    const c = S.mode === "chord" && cur.chords?.[relI];
    $("rel").hidden = !c;
    if (!c) {
      relP = null;
      return;
    }
    const R = relOf(c);
    relL = [];
    relP = null;
    $("relt").textContent = `More chords that go with ${c.t}`;
    $("reln").textContent =
      `${c.t} is made of ${[...new Set(c.iv.map((x) => CR[pc(c.r + x)]))].join(", ")}. Tap a chord to hear it after ${c.t}.` +
      (R.full ? "" : " No single key holds all of its notes, so these are the closest keys.");
    $("relg").innerHTML = R.G.map(
      ([t, a]) =>
        `<h4>${t}</h4><div class="row">${a
          .map((o) => {
            relL.push(o);
            return `<button type="button" data-r="${relL.length - 1}" aria-pressed="false">${o.t}</button>`;
          })
          .join("")}</div>`,
    ).join("");
    $("relp").hidden = true;
    if (go)
      $("rel").scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth",
      });
  }
  const shapeOf = (o) => (isB() ? btone(o.r, o.q) : (shapes(o.r, o.q)[0] || shapes(o.r, "")[0]).n),
    playTwo = (a, b) => {
      if (on) stop();
      audio();
      ac.resume();
      prep([a, b].flatMap((n) => [{ n, st: "D" }, ...(isB() ? n.map((x) => ({ n: [x], st: "D" })) : [])])).then(() => {
        for (const x of live) {
          try {
            x.stop();
          } catch (z) {}
        }
        live = [];
        const t = ac.currentTime + 0.05;
        [a, b].forEach((n, k) =>
          isB()
            ? n.forEach((x, m) => note({ n: [x], st: "D" }, t + k * 1.3 + m * 0.28, 0.5))
            : note({ n, st: "D" }, t + k * 1.1, 1.3),
        );
      });
    };
  function pathUI() {
    const l = les,
      ok = pdone(l),
      n = LS.indexOf(l),
      nx = LS[n + 1],
      cnt = LS.filter(pdone).length,
      g = l.go;
    $("pbar").style.width = (cnt / LS.length) * 100 + "%";
    $("pcnt").textContent = `${cnt} of ${LS.length} steps done`;
    $("pgo").hidden = !g.go;
    if (g.go) $("pgo").textContent = g.lab;
    $("pok").textContent = ok
      ? nx
        ? `Next: ${nx.t}`
        : "You finished the path"
      : g.x
        ? "Done, next step"
        : g.t
          ? "Skip, I’ve played enough"
          : "Skip, I can already do this";
    $("pok").className = ok || g.x ? "big" : "";
    $("pbk").hidden = n === 0;
    const sc = S.p[l.id]?.s || 0;
    $("pst").textContent = ok
      ? g.x || S.p[l.id]?.k
        ? "Done."
        : g.t
          ? `Done. You played for ${mm(Math.min(sc, 5999))}.`
          : `Done. You reached ${g.g} BPM.`
      : g.t
        ? `Play for ${g.t} minutes in total. So far: ${mm(sc)}.`
        : g.g
          ? `To finish: play it at ${g.g} BPM and rate it clean.`
          : "";
    $("plist").innerHTML = ROUTE[S.o.inst].map(([st, A_], si) => {
      const mine = LS.filter((x) => x.si === si),
        dn = mine.filter(pdone).length;
      return `<details name="rg-plist"${l.si === si ? " open" : ""}><summary><b>${si + 1}. ${st}</b><small>${dn === mine.length ? "Finished" : `${dn} of ${mine.length}`}</small></summary><div class="ds">${mine.map((x) => `<button type="button" data-l="${x.id}" class="${pdone(x) ? "ok" : ""}" aria-current="${x === l}"><i>${pdone(x) ? "✓" : LS.indexOf(x) + 1}</i><span>${x.t}</span><small>${x.go.song ? "song" : x.go.x ? "read" : x.go.t ? x.go.t + " min" : stepGoal(x) + " BPM"}</small></button>`).join("")}</div></details>`;
    }).join("");
  }
  function lesson(l) {
    les = l;
    S.les = l.id;
    const d = lessonDrill(l),
      isC = !!l.go.c;
    shown = -1;
    $("pchord").hidden = !isC;
    $("pback").hidden = !l.go.band;
    $("bpl").hidden = true;
    $("sty").hidden = true;
    $("trn").hidden = !!d.read;
    $("dd").classList.toggle("bigt", true);
    pick(d);
    $("nxt").hidden = true;
    if (isC) {
      $("cbx").className = "pre ro";
      $("cbx").innerHTML = d.chords
        .map((x, i) => `<div data-i="${i}"><b>${x.t}</b>${cbox(x)}</div>`)
        .join("");
    }
    tshow(!!l.go.tune, true);
    local();
    pathUI();
  }
  let ed = { id: "", tab: "", name: "", b: 2, sp: 0 };
  const blank = () =>
      names()
        .slice()
        .reverse()
        .map((n) => n + "|")
        .join("\n"),
    mineAll = () =>
      Object.entries(S.m)
        .filter(([, v]) => !v.x && v.i === S.o.inst && v.ns === NS)
        .sort((a, b) => b[1].at - a[1].at);
  const mdrill = () => {
    tuneFor({});
    const q = readTab(ed.tab, ed.b, ed.sp);
    $("mm").textContent = q.err || `${q.ev.length} notes, ${q.len / 4} bar${q.len === 4 ? "" : "s"}.`;
    return {
      id: ed.id ? "m-" + ed.id : "draft",
      name: ed.name || "Untitled",
      sub: ed.id ? "Your tab" : "Your tab, not saved yet",
      desc: q.err || "",
      ev: q.ev || [],
      len: q.len || 4,
      min: 1 / ed.b,
      start: 60,
      goal: { 1: 160, 2: 130, 3: 110, 4: 90 }[ed.b],
      tips: ["The finger numbers are a suggestion that keeps your hand still. Use what feels better."],
    };
  };
  const eload = (id) => {
    const v = S.m[id];
    tuneFor({});
    ed =
      v && !v.x
        ? { id, tab: v.tab, name: v.name, b: v.b, sp: v.sp }
        : { id: "", tab: blank(), name: "", b: 2, sp: 0 };
    S.mid = v ? id : "";
    $("mn").value = ed.name;
    $("mt").value = ed.tab;
    $("mb").value = ed.b;
    $("ms").value = ed.sp;
    $("md").hidden = !ed.id;
    $("mt").rows = NS + 1;
    edNeck();
    pick(mdrill());
  };
  let et = 0;
  const eread = () => {
    ed.tab = $("mt").value;
    ed.name = $("mn").value.trim();
    ed.b = +$("mb").value;
    ed.sp = +$("ms").value;
    clearTimeout(et);
    et = setTimeout(() => {
      if (S.mode === "mine") pick(mdrill());
    }, 180);
  };
  ["mt", "mn"].forEach((i) => ($(i).oninput = eread));
  ["mb", "ms"].forEach((i) => ($(i).onchange = eread));
  // what joins the next tapped note to the last one: nothing, a slide, or a hammer-on (a pull-off when it goes down)
  let tie = "";
  const tied = (v) => {
    tie = v;
    $("tslide").setAttribute("aria-pressed", v === "/");
    $("thammer").setAttribute("aria-pressed", v === "h");
  };
  $("tslide").onclick = () => tied(tie === "/" ? "" : "/");
  $("thammer").onclick = () => tied(tie === "h" ? "" : "h");
  // bend or shake the last note; again takes it off
  const mark = (c) => {
    const l = $("mt").value.split("\n");
    while (l.length && !l[l.length - 1].trim()) l.pop();
    const b = l.length - NS;
    if (b < 0) return;
    const h = l.slice(b),
      E_ = Math.max(...h.map((x) => (/.*\d/.exec(x.slice(0, x.search(/(?:[b~]*[-|]*)$/))) || [""])[0].length));
    if (!E_) return;
    const old = h.reduce((m, x) => (/\d/.test(x[E_ - 1] || "") ? /^[b~]*/.exec(x.slice(E_))[0] : m), ""),
      now = ["b", "~"].filter((k) => (k === c) !== old.includes(k)).join("");
    h.forEach(
      (x, k) =>
        (l[b + k] =
          x.slice(0, E_) + (/\d/.test(x[E_ - 1] || "") ? now : "-".repeat(now.length)) + x.slice(E_ + old.length)),
    );
    $("mt").value = l.join("\n");
    eread();
  };
  $("tbend").onclick = () => mark("b");
  $("tshake").onclick = () => mark("~");
  const col = (f) => {
    const l = $("mt").value.split("\n");
    while (l.length && !l[l.length - 1].trim()) l.pop();
    if (l.length < NS) l.splice(0, l.length, ...blank().split("\n"));
    const b = l.length - NS,
      w = Math.max(...l.slice(b).map((x) => x.length)),
      t = l.slice(b).map((x, k) => {
        const p = tie && /(\d+)[b~]*$/.exec(x.padEnd(w, "-")),
          v = f(k);
        return x.padEnd(w, "-") + (p && /\d/.test(v) ? (tie === "h" && +v < +p[1] ? "p" : tie) : "-") + v;
      });
    tied("");
    const m = Math.max(...t.map((x) => x.length));
    t.forEach((x, k) => (l[b + k] = x.padEnd(m, "-")));
    $("mt").value = l.join("\n");
    eread();
    $("mt").scrollLeft = 1e6;
  };
  $("mr").onclick = () => col((k) => (k === 0 ? "r" : "-"));
  $("mx").onclick = () => {
    $("mt").value = blank();
    eread();
  };
  $("mu").onclick = () => {
    const l = $("mt").value.split("\n");
    while (l.length && !l[l.length - 1].trim()) l.pop();
    const b = l.length - NS;
    if (b < 0) return;
    const h = l.slice(b);
    let w = Math.max(...h.map((x) => x.length));
    const at = (c) => h.some((x) => /[\drb~]/.test(x[c] || ""));
    let c = w - 1;
    while (c > 0 && !at(c)) c--;
    while (c > 0 && at(c)) c--;
    const m = Math.min(...h.map((x) => (x.indexOf("|") < 0 ? 0 : x.indexOf("|") + 1)));
    c = Math.max(c, m);
    h.forEach((x, k) => (l[b + k] = x.slice(0, c)));
    $("mt").value = l.join("\n");
    eread();
  };
  function edNeck() {
    const X0 = 52,
      F = (940 - X0 - 8) / 16,
      gp = NS > 4 ? 24 : 32,
      y = (s) => 18 + (NS - 1 - s) * gp + (NS < 6 ? 12 : 0),
      M = (x) => (S.o.left ? 940 - x : x),
      nz = names();
    let o = `<rect x="0" y="0" width="940" height="176" fill="#131009"/><rect x="${S.o.left ? 8 : X0 + F}" y="8" width="${15 * F}" height="140" fill="#37271b"/>`;
    for (let i = 1; i <= 16; i++)
      o += `<path d="M${M(X0 + i * F)} 8V148" stroke="#bdb6a6" stroke-width="${i === 1 ? 9 : 2}"/>`;
    for (let f = 0; f < 16; f++)
      o += `<text x="${M(X0 + (f + 0.5) * F)}" y="168" fill="#cbc6bd" font-size="15" font-weight="600" text-anchor="middle">${f}</text>`;
    for (let s = 0; s < NS; s++) {
      o += `<path d="M${M(X0)} ${y(s)}H${M(X0 + 16 * F)}" stroke="#d9d4c8" stroke-width="${1 + (NS - 1 - s) * 0.4}"/><text x="${M(24)}" y="${y(s) + 5}" fill="#cbc6bd" font-size="15" font-weight="600" text-anchor="middle">${nz[s]}</text>`;
      for (let f = 0; f < 16; f++)
        o += `<rect class="h" data-s="${s}" data-f="${f}" x="${M(X0 + (f + (S.o.left ? 1 : 0)) * F)}" y="${y(s) - gp / 2}" width="${F}" height="${gp}" fill="#fff" fill-opacity="0"/>`;
    }
    $("ed").innerHTML = o;
  }
  $("ed").onclick = (e) => {
    const t = e.target;
    if (t.dataset?.s === undefined) return;
    const s = +t.dataset.s,
      f = t.dataset.f;
    col((k) => (k === NS - 1 - s ? f : "-"));
    audio();
    ac.resume();
    prep([{ n: [[s, +f, 1]], st: "D" }]).then(() => {
      if (!on) note({ n: [[s, +f, 1]], st: "D" }, ac.currentTime + 0.02, 0.8);
    });
  };
  const mput = (id, v) => {
    S.m[id] = v;
    push("m-" + id, v);
  };
  $("mv").onclick = () => {
    clearTimeout(et);
    eread();
    clearTimeout(et);
    tuneFor({});
    const q = readTab(ed.tab, ed.b, ed.sp);
    if (q.err) {
      $("mm").textContent = q.err;
      return;
    }
    if (!ed.id) ed.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    ed.name = ed.name || "Untitled";
    $("mn").value = ed.name;
    S.mid = ed.id;
    mput(ed.id, {
      name: ed.name,
      tab: ed.tab.slice(0, 30000),
      b: ed.b,
      sp: ed.sp,
      i: S.o.inst,
      ns: NS,
      at: Date.now(),
    });
    $("md").hidden = false;
    pick(mdrill());
    $("mm").textContent = "Saved. " + $("mm").textContent;
  };
  $("mw").onclick = () => eload("");
  $("md").onclick = () => {
    const b = $("md");
    if (b.dataset.a !== "1") {
      b.dataset.a = "1";
      b.textContent = "Tap again to delete";
      setTimeout(() => {
        b.dataset.a = "";
        b.textContent = "Delete";
      }, 3500);
      return;
    }
    b.dataset.a = "";
    b.textContent = "Delete";
    mput(ed.id, { x: 1, at: Date.now() });
    eload("");
  };
  function mlist() {
    const A_ = mineAll(),
      m = $("ml");
    m.textContent = "";
    A_.forEach(([id, v]) => {
      const b = document.createElement("button"),
        i = document.createElement("i"),
        n = document.createElement("span"),
        t = document.createElement("small"),
        k = S.d["m-" + id]?.b || 0;
      b.type = "button";
      b.setAttribute("aria-current", id === ed.id);
      i.textContent = "♪";
      n.textContent = v.name;
      t.textContent = k ? `best ${k} BPM` : "new";
      b.append(i, n, t);
      b.onclick = () => eload(id);
      m.append(b);
    });
  }
  function mode(m, q) {
    if (wk) {
      if (on) stop();
      wk = null;
    }
    if (on) stop();
    if (m === "path" && !S.keep) {
      S.keep = { sc: S.sc, ch: S.ch, tg: S.o.tg, tb: S.o.tb };
      S.o.tg = S.o.tb = "std";
    } else if (m !== "path" && S.keep) {
      const k = S.keep;
      S.sc = k.sc;
      S.ch = k.ch;
      S.o.tg = k.tg;
      S.o.tb = k.tb || S.o.tb;
      delete S.keep;
    }
    LS = LSS[S.o.inst];
    const was = S.mode;
    S.mode = m;
    setup();
    drills();
    root.dataset.m = m;
    $("ptop").hidden = $("pcnt").hidden = $("pfoot").hidden = $("ppath").hidden = m !== "path";
    $("psong").hidden = m !== "song";
    $("trn").hidden = $("sty").hidden = false;
    tshow(false);
    $("dd").classList.remove("bigt");
    $("nextrow").hidden = true;
    if (m === "path") $("trn").before($("tips"));
    else $("trn").after($("tips"));
    $("pscale").hidden = $("bpl").hidden = m !== "scale";
    $("pchord").hidden = m !== "chord";
    $("nxt").hidden = true;
    $("rel").hidden = true;
    $("pback").hidden = m !== "scale" && m !== "chord" && m !== "lick" && m !== "song";
    if (m === "lick" || m === "song") {
      $("sty").hidden = true;
      $("bv").value = S.o.bv;
    }
    $("plick").hidden = m !== "lick";
    $("pmine").hidden = m !== "mine";
    $("pprog").hidden = $("pwk").hidden = m !== "prog";
    A(".md").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m));
    local();
    PL = plan();
    if (m === "path") lesson(LS.find((l) => l.id === S.les && (was === "path" || !pdone(l))) || pnext());
    else if (m === "scale") scales();
    else if (m === "chord") chordsUI();
    else if (m === "song") song(S.sg.id);
    else if (m === "lick") pick(KL.find((d) => d.id === S.lk?.[S.o.inst]) || KL[0]);
    else if (m === "mine")
      eload(
        S.m[S.mid] && !S.m[S.mid].x && S.m[S.mid].i === S.o.inst && S.m[S.mid].ns === tun()[1].length
          ? S.mid
          : "",
      );
    else pick(progCur());
  }
  A(".md").forEach((b) => (b.onclick = () => mode(b.dataset.m)));
  const setup = () => {
    $("oi").value = S.o.inst;
    opt(
      $("ot"),
      Object.entries(TUN[S.o.inst]).map(([k, v]) => [k, v[0]]),
      TUN[S.o.inst][S.o[tk()]] ? S.o[tk()] : "std",
    );
  };
  $("oi").onchange = (e) => {
    if (on) stop();
    S.o.inst = e.target.value;
    setup();
    drills();
    if (ac) load(vn());
    mode(S.mode);
  };
  $("ot").onchange = (e) => {
    if (on) stop();
    S.o[tk()] = e.target.value;
    drills();
    mode(S.mode);
  };
  setup();
  $("sv").textContent = "Progress is saved in this browser.";
  if (!["path", "song", "prog", "lick", "scale", "chord", "mine"].includes(S.mode)) S.mode = "path";
  mode(S.mode);
  const golesson = (l) => {
    lesson(l);
    toTop();
  };
  $("pok").onclick = () => {
    const nx = LS[LS.indexOf(les) + 1];
    if (!pdone(les)) pmark(les, { v: 1, k: 1 });
    if (on) stop();
    if (nx) golesson(nx);
    else pathUI();
  };
  $("pbk").onclick = () => golesson(LS[Math.max(0, LS.indexOf(les) - 1)]);
  $("pgo").onclick = () => {
    if (les.go.song) Object.assign(S.sg, { id: les.go.song, part: les.go.part || S.sg.part });
    mode(les.go.go);
    toTop(root);
  };
  $("plist").onclick = (e) => {
    const b = e.target.closest("[data-l]");
    if (b) golesson(LS.find((l) => l.id === b.dataset.l));
  };
  $("ptune").onclick = (e) => {
    const b = e.target.closest("[data-s]");
    if (!b) return;
    const s0 = +b.dataset.s,
      // while listening, tapping a string also means: only this one. Again lets the tuner choose
      free = tn && tn.only === s0;
    if (tn) {
      tn.only = free ? null : s0;
      tstrings();
      if (free) return;
    }
    audio();
    ac.resume();
    const at = (f) => {
      const o = OP;
      OP = tun()[1];
      try {
        return f();
      } finally {
        OP = o;
      }
    };
    at(() => prep([{ n: [[s0, 0, 0]], st: "D" }])).then(() => {
      for (const x of live) {
        try {
          x.stop();
        } catch (z) {}
      }
      live = [];
      at(() =>
        (tn ? [0] : [0, 2.1, 4.2]).forEach((t) =>
          note({ n: [[s0, 0, 0]], st: "D" }, ac.currentTime + 0.03 + t, 2.1),
        ),
      );
    });
  };
  // ---- the tuner: hears one string at a time through a microphone or an audio interface
  $("tno").onclick = () => tshow($("tnr").hidden);
  $("tnl").onclick = () => (tn ? tstop() : tlisten(S.o.mic));
  $("tns").onchange = (e) => tlisten(e.target.value, true);
  document.addEventListener("visibilitychange", () => document.hidden && tstop(), { signal });
  navigator.mediaDevices?.addEventListener?.("devicechange", () => tn && tinputs(), { signal });
  fit();
  raf = requestAnimationFrame(draw);
  // ---- merge saved records with what is in this browser: the best speed, the longest time and the newest tab win
  const merge = (docs) => {
    const seen = {};
    docs.forEach(({ id: k, data: v }) => {
      seen[k] = 1;
      if (k.startsWith("d-")) {
        const n = k.slice(2),
          a = S.d[n];
        const h = [...new Map([...(v.h || []), ...(a?.h || [])].map((x) => [x[0], x])).values()]
          .sort((x, y) => x[0] - y[0])
          .slice(-40);
        const lastA = a?.h?.at(-1)?.[0] || 0,
          lastV = v.h?.at(-1)?.[0] || 0;
        S.d[n] = { b: Math.max(v.b || 0, a?.b || 0), t: (lastA > lastV ? a.t : v.t) || v.t || null, h, ...(v.g || a?.g ? { g: v.g || a.g } : {}) };
      } else if (k.startsWith("p-")) {
        const n = k.slice(2),
          a = S.p[n] || {};
        S.p[n] = { ...a, ...v, s: Math.max(+v.s || 0, a.s || 0) };
      } else if (k.startsWith("m-")) {
        const n = k.slice(2);
        if (!S.m[n] || (v.at || 0) > (S.m[n].at || 0)) S.m[n] = { ...v };
        else if ((S.m[n].at || 0) > (v.at || 0)) seen[k] = 0;
      } else if (k.startsWith("y-")) {
        const n = k.slice(2);
        S.y[n] = Math.max(+v.s || 0, S.y[n] || 0);
      }
    });
    return seen;
  };
  const sync = (seen) => {
    for (const n in S.d) if (!seen["d-" + n] && (S.d[n].h?.length || S.d[n].g)) push("d-" + n, S.d[n]);
    for (const n in S.p) if (!seen["p-" + n]) push("p-" + n, S.p[n]);
    for (const n in S.m) if (!seen["m-" + n]) push("m-" + n, S.m[n]);
    for (const n in S.y) if (!seen["y-" + n]) push("y-" + n, { s: S.y[n] });
  };
  // ---- progress as a file, to keep safe or to carry to another device
  $("sx").onclick = () => {
    const all = (k, o, f = (v) => v) => Object.entries(o).map(([n, v]) => ({ id: `${k}-${n}`, data: f(v) })),
      docs = [...all("d", S.d), ...all("p", S.p), ...all("m", S.m), ...all("y", S.y, (s) => ({ s }))],
      a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ app: "riff-gym", version: 1, docs })], { type: "application/json" }),
    );
    a.download = `riff-gym-progress-${day()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    $("sv").textContent = "Saved to a file. Keep it somewhere safe, or open it here on another device.";
  };
  // a file can come from anywhere, so only take what looks like progress
  const sane = ({ id, data: v } = {}) => {
    if (typeof id !== "string" || id.length > 200 || !v || typeof v !== "object") return null;
    const k = id[0],
      n = id.slice(2),
      num = (x, hi) => (Number.isFinite(x) && x >= 0 && x <= hi ? x : 0),
      own = v.g >= 30 && num(v.g, 260) ? { g: Math.round(v.g) } : {};
    if (id[1] !== "-" || !n || n in {}) return null;
    if (k === "d")
      return {
        id,
        data: {
          b: num(v.b, 400),
          t: num(v.t, 400) || null,
          h: (Array.isArray(v.h) ? v.h : [])
            .filter((x) => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite))
            .slice(-40),
          ...own,
        },
      };
    if (k === "p") return { id, data: { ...(v.v ? { v: 1 } : {}), ...(v.k ? { k: 1 } : {}), s: num(v.s, 1e7), ...own } };
    if (k === "y") return /^\d{4}-\d\d-\d\d$/.test(n) ? { id, data: { s: num(v.s, 86400) } } : null;
    if (k !== "m") return null;
    if (v.x) return { id, data: { x: 1, at: num(v.at, 1e14) } };
    if (typeof v.tab !== "string" || !TUN[v.i] || !Object.hasOwn(TUN, v.i)) return null;
    return {
      id,
      data: {
        name: String(v.name || "Untitled").slice(0, 60),
        tab: v.tab.slice(0, 30000),
        b: [1, 2, 3, 4].includes(v.b) ? v.b : 2,
        sp: v.sp ? 1 : 0,
        i: v.i,
        ns: [4, 5, 6].includes(v.ns) ? v.ns : 6,
        at: num(v.at, 1e14),
      },
    };
  };
  $("si").onclick = () => $("sf").click();
  $("sf").onchange = async () => {
    const f = $("sf").files[0];
    $("sf").value = "";
    if (!f) return;
    let docs = null;
    try {
      const q = f.size < 2e7 && JSON.parse(await f.text());
      if (q?.app === "riff-gym" && Array.isArray(q.docs)) docs = q.docs.map((x) => sane(x || {})).filter(Boolean);
    } catch {}
    if (dead) return;
    if (!docs) {
      $("sv").textContent = "That doesn’t look like a Riff Gym progress file. Nothing was changed.";
      return;
    }
    merge(docs);
    if (cloud) sync({});
    if (on) stop();
    $("rate").hidden = true;
    mode(S.mode);
    const st = LS.filter(pdone).length,
      tb = Object.values(S.m).filter((v) => !v.x).length;
    $("sv").textContent = `Loaded and added to what was here: ${st} step${st === 1 ? "" : "s"} done, ${tb} tab${tb === 1 ? "" : "s"}.`;
  };
  // ---- account storage, when the page passes a store. Merges what is saved there with what is in this browser
  (async () => {
    if (!store) return;
    try {
      const docs = await store.load();
      if (dead) return;
      const seen = merge(docs);
      cloud = { doc: (k) => ({ set: (v) => store.save(k, v) }) };
      sync(seen);
      local();
      $("sv").textContent = "Progress is saved to your account.";
      if (!on && !wk) {
        bpm = tempo(cur);
        PL = plan();
        paint();
      } else if (S.mode === "mine") mlist();
      if (S.mode === "path" && les && !on) lesson(pdone(les) ? pnext() : les);
    } catch {}
  })();
  if (debug)
    window.__riffGym = {
      relOf,
      get LS() {
        return LS;
      },
      hear,
      get KL() {
        return KL;
      },
      SONGS,
      songDrill,
      song,
      seek,
      where,
      PATH,
      lesson,
      lessonDrill,
      pdone,
      readShape,
      nameShape,
      nextChords,
      voicing,
      keyOf,
      TP,
      shapes,
      btone,
      chordDrill,
      CQ,
      CR,
      CS,
      OC,
      STD,
      get D() {
        return D;
      },
      scaleDrill,
      places,
      readTab,
      mode,
      drills,
      setup,
      SC,
      TUN,
      prog,
      spell,
      key,
      get OP() {
        return OP;
      },
      get vw() {
        return vw;
      },
      get sec() {
        return sec;
      },
      bnote,
      get bbus() {
        return bbus;
      },
      load,
      VB,
      note,
      get ac() {
        return ac;
      },
      get out() {
        return out;
      },
      get gbus() {
        return gbus;
      },
      S,
      audio,
      pluck,
      REC,
      near,
      wanted,
      wholeChord,
      prep,
      mk,
      get cur() {
        return cur;
      },
      pick,
      get bpm() {
        return bpm;
      },
    };
  return {
    destroy() {
      if (dead) return;
      tstop();
      stop();
      dead = true;
      pending = 0;
      life.abort();
      cancelAnimationFrame(raf);
      clearInterval(timer);
      clearTimeout(et);
      ro.disconnect();
      if (ac) ac.close().catch(() => {});
      if (debug) delete window.__riffGym;
      root.innerHTML = "";
      delete root.dataset.m;
    },
  };
}
