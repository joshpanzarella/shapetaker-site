// Checks Riff Gym in a real browser. Start the site first (npm run dev), then: node scripts/test-riff-gym.mjs
// Another address: node scripts/test-riff-gym.mjs http://localhost:3001
// Needs the dev server: the music checks use window.__riffGym, which production builds leave out.
// The songs have their own script, which can run at the same time: node scripts/test-riff-gym-songs.mjs
// In Safari's engine: BROWSER=webkit node scripts/test-riff-gym.mjs
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:3000";
const browser =
  process.env.BROWSER === "webkit"
    ? await webkit.launch()
    : await chromium.launch({
        args: ["--autoplay-policy=no-user-gesture-required"],
        executablePath: process.env.CHROMIUM_PATH || undefined,
      });
const errors = [];
const failed = [];
let count = 0;
const check = (name, ok, detail = "") => {
  count++;
  if (!ok) failed.push(name);
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail !== "" ? ` (${detail})` : ""}`);
};

const open = async (options) => {
  const page = await browser.newPage(options);
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(`${base}/projects/riff-gym`);
  await page.waitForFunction(() => window.__riffGym, null, { timeout: 15000 });
  return page;
};

const page = await open({ viewport: { width: 1100, height: 1200 } });
const text = (sel) => page.innerText(sel);

// ---- the music: every scale, key, position and tuning, and every chord shape
const music = await page.evaluate(() => {
  const g = window.__riffGym;
  const pc = (m) => ((m % 12) + 12) % 12;
  const bad = [];
  let positions = 0;
  let shapes = 0;
  const keep = { inst: g.S.o.inst, tg: g.S.o.tg, tb: g.S.o.tb };
  for (const inst in g.TUN)
    for (const t in g.TUN[inst]) {
      g.S.o.inst = inst;
      g.S.o[inst === "bass" ? "tb" : "tg"] = t;
      g.drills();
      for (const s in g.SC)
        for (let k = 0; k < 12; k++) {
          const set = new Set(g.SC[s][1].map((x) => pc(k + x[0])));
          for (const p of g.places(s, k)) {
            positions++;
            const m = p.n.map(([x, f]) => g.OP[x] + f);
            m.forEach((v, i) => {
              if (!set.has(pc(v))) bad.push(["off scale", t, s, k]);
              if (i) {
                let q = m[i - 1] + 1;
                while (!set.has(pc(q))) q++;
                if (q !== v) bad.push(["gap", t, s, k]);
              }
              if ((p.n[i][1] === 0) !== (p.g[i] === 0)) bad.push(["finger", t, s, k]);
            });
          }
        }
    }
  Object.assign(g.S.o, keep);
  g.drills();
  for (let r = 0; r < 12; r++)
    for (const q in g.CQ)
      for (const v of g.shapes(r, q)) {
        shapes++;
        const w = g.nameShape(v.n);
        if (w.r !== r || w.q !== q) bad.push(["chord", r, q, w.t]);
      }
  return {
    positions,
    shapes,
    bad: bad.slice(0, 5),
    steps: g.LS.length,
    drills: g.D.length,
    scales: Object.keys(g.SC).length,
    licks: g.KL.length,
    songs: g.SONGS.length,
  };
});
check("scales and chords are correct", !music.bad.length, `${music.positions} positions, ${music.shapes} shapes ${JSON.stringify(music.bad)}`);
// chords people write themselves: the right name and key, and ideas a hand can play that stay in the key
const own = await page.evaluate(() => {
  const g = window.__riffGym;
  const pc = (m) => ((m % 12) + 12) % 12;
  const T = [40, 45, 50, 55, 59, 64];
  const read = (t) => {
    const z = g.readShape(t);
    return { ...g.nameShape(z.n), n: z.n, own: t };
  };
  const bad = [];
  let ideas = 0;
  const bm = read("7x0670");
  const first = `${bm.t} in ${g.nextChords([bm]).key}`;
  for (const t of ["7x0670", "x32030", "x02000", "x02010", "3x0230", "x79800", "xx0222", "x24400", "0x9900", "x46600", "320002", "x01210"]) {
    const c = read(t);
    const N = g.nextChords([c]);
    const key = new Set((N.K.md === "maj" ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10]).map((x) => pc(N.K.k + x)));
    for (const o of [...N.safe, ...N.bold]) {
      if (!o.n) continue;
      ideas++;
      const fr = o.n.map((x) => x[1]).filter(Boolean);
      const w = g.nameShape(o.n);
      if (w.t !== o.t) bad.push([t, o.t, "name", w.t]);
      if (fr.length && Math.max(...fr) - Math.min(...fr) > 3) bad.push([t, o.t, "stretch"]);
      if (!o.out && o.n.some(([x, f]) => !key.has(pc(T[x] + f)))) bad.push([t, o.t, "off key"]);
    }
  }
  return { first, ideas, bad };
});
check("7x0670 is a B minor chord", own.first === "Bm(add9,11) in B minor", own.first);
check("ideas after your own chords fit", own.ideas > 40 && !own.bad.length, `${own.ideas} ideas ${JSON.stringify(own.bad.slice(0, 4))}`);
// licks: whole bars, notes a hand can reach, and long notes that agree with the chord behind them
const licks = await page.evaluate(() => {
  const g = window.__riffGym;
  const pc = (m) => ((m % 12) + 12) % 12;
  const bad = [];
  let n = 0;
  const was = g.S.o.inst;
  for (const inst of ["guitar", "bass"]) {
    g.S.o.inst = inst;
    g.drills();
    const T = g.STD[inst === "bass" ? 4 : 6];
    for (const l of g.KL) {
      n++;
      if (l.len % 4 || (l.len / l.prog.cb) % l.prog.c.length) bad.push([l.id, "bars", l.len]);
      const last = l.ev.at(-1);
      if (last.b + last.d > l.len + 1e-6) bad.push([l.id, "too long"]);
      l.ev.forEach((e, i) => {
        const c = l.prog.c[Math.floor(e.b / l.prog.cb) % l.prog.c.length];
        const tones = new Set(g.CQ[c.q].map((x) => pc(c.r + x)));
        // chords: every string has to belong to the chord
        if (e.n.length > 2 && e.n.some(([s, f]) => ![...tones, pc(c.r + 2), pc(c.r + 9)].includes(pc(T[s] + f)))) bad.push([l.id, `beat ${e.b}`, c.t, "wrong chord"]);
        if (e.n.some(([, f, k]) => (f === 0) !== (k === 0)) || new Set(e.n.map(([s]) => s)).size !== e.n.length) bad.push([l.id, "finger", e.b]);
        for (const x of c.q === "" ? [2, 9, 11] : [2, 9]) tones.add(pc(c.r + x));
        const at = pc(T[e.n[0][0]] + e.n[0][1] + Math.round(e.bd));
        // a long note may also lean on the chord, as long as it then steps onto it
        const nx = l.ev[i + 1];
        const to = nx && pc(T[nx.n[0][0]] + nx.n[0][1]);
        const there = nx && l.prog.c[Math.floor(nx.b / l.prog.cb) % l.prog.c.length];
        const fits = nx && (tones.has(to) || [...g.CQ[there.q], 2, 9].some((x) => pc(there.r + x) === to));
        // a walking bass passes through other notes, but has to say the chord on beat 1
        const walks = inst === "bass" && l.sty === "swing" && e.b % l.prog.cb;
        const leans = walks || (fits && Math.min(pc(to - at), pc(at - to)) <= 2);
        if (e.d >= 1 && !tones.has(at) && !leans) bad.push([l.id, `bar ${Math.floor(e.b / 4) + 1}`, c.t, `${e.n[0]}`]);
        if (e.sl && !e.from) bad.push([l.id, "slide from nowhere"]);
        const p = l.ev[i - 1];
        if ((e.st === "H" || e.st === "P") && (!p || p.n[0][0] !== e.n[0][0] || (e.st === "H") !== e.n[0][1] > p.n[0][1])) bad.push([l.id, "slur", `${e.n[0]}`]);
        // the hand sits where the index finger would be: it may move a fret or two between neighbors, no more
        const hand = ([, f, k]) => f - k;
        if (p && e.st !== "T" && p.st !== "T" && e.n[0][1] && p.n[0][1] && e.b - p.b < 0.4 && Math.abs(hand(e.n[0]) - hand(p.n[0])) > 2) bad.push([l.id, "jump", `${p.n[0]} to ${e.n[0]}`]);
      });
    }
  }
  g.S.o.inst = was;
  g.drills();
  return { n, bad };
});
check("licks fit the hand and the chords", licks.n === 73 && !licks.bad.length, `${licks.n} licks ${JSON.stringify(licks.bad)}`);
// exercises: whole bars, parts that start on a bar and change every few bars, slurs that go the right way
const parts = await page.evaluate(() => {
  const g = window.__riffGym;
  const bad = [];
  let n = 0;
  const was = g.S.o.inst;
  for (const inst of ["guitar", "bass"]) {
    g.S.o.inst = inst;
    g.drills();
    for (const d of g.D) {
      n++;
      const last = d.ev.at(-1);
      if (d.len % 4 || Math.abs(last.b + last.d - d.len) > 1e-6) bad.push([d.id, "bars", d.len, last.b + last.d]);
      if (d.len < 16 || !d.lab || d.lab.length < 2) bad.push([d.id, "never changes"]);
      d.lab.forEach(([b], i) => {
        const to = d.lab[i + 1]?.[0] ?? d.len;
        if (b % 4 || to - b < 4 || to - b > 24) bad.push([d.id, "part", b, to]);
        if (!d.ev.some((e) => Math.abs(e.b - b) < 1e-6)) bad.push([d.id, "part starts on nothing", b]);
      });
      d.ev.forEach((e, i) => {
        const p = d.ev[i - 1];
        if (i && Math.abs(p.b + p.d - e.b) > 1e-6) bad.push([d.id, "gap", e.b]);
        for (const [x, f, k] of e.n) if (!(x >= 0 && x < (inst === "bass" ? 4 : 6) && f >= 0 && f <= 22 && (f === 0) === (k === 0))) bad.push([d.id, "note", `${x},${f},${k}`]);
        if ((e.st === "H" || e.st === "P") && (!p || p.n[0][0] !== e.n[0][0] || (e.st === "H") !== e.n[0][1] > p.n[0][1])) bad.push([d.id, "slur", e.b]);
        const hand = ([, f, k]) => f - k;
        if (p && d.min < 0.5 && e.n[0][1] && p.n[0][1] && p.d < 0.4 && Math.abs(hand(e.n[0]) - hand(p.n[0])) > 5 && !d.lab.some(([b]) => b === e.b)) bad.push([d.id, "jump", e.b]);
      });
    }
  }
  g.S.o.inst = was;
  g.drills();
  // every section of the program is worth opening
  let few = 99;
  for (const inst of ["guitar", "bass"]) {
    g.S.o.inst = inst;
    g.drills();
    for (let lv = 0; lv < 6; lv++) few = Math.min(few, g.D.filter((d) => d.lv === lv).length);
  }
  g.S.o.inst = was;
  g.drills();
  return { n, few, bad: bad.slice(0, 12) };
});
check("at least ten drills in every section", parts.few >= 10, `${parts.few}`);
check("exercises change as they go", parts.n === 124 && !parts.bad.length, `${parts.n} exercises ${JSON.stringify(parts.bad)}`);
// tab reading: bends, releases, vibrato, slides, palm mutes
const tab = await page.evaluate(() => {
  const g = window.__riffGym;
  g.drills();
  const read = (a, b = "", pm = "") => {
    const L = ["e", "B", "G", "D", "A", "E"].map((n) => `${n}|${"-".repeat(40)}|`);
    const put = (i, t) => (L[i] = `${L[i].slice(0, 2)}${t.padEnd(40, "-")}|`);
    put(2, a);
    if (b) put(5, b);
    const q = g.readTab((pm ? pm + "\n" : "") + L.join("\n"), 2, 0);
    return q.err || q.ev.map((e) => [e.n.map((x) => x[1]).join("+"), e.bd ? `b${e.bd}` : "", e.rl ? "r" : "", e.vb ? "~" : "", e.from ? `s${e.from}` : "", e.pm ? "pm" : "", /[HP]/.test(e.st) ? e.st : ""].join("")).join(" ");
  };
  return [
    read("-7b9--5-"), read("-7b9r7p5--5-"), read("-7b--7b(8)--7bfull-"), read("-12b14~~--7~--5v-"), read("-5/7--9\\7--"),
    read("-r-5h7--"), read("-/7-"), read("-7b9r7-", "----0--0-3--", "  PM-----|"),
  ];
});
const tabWant = ["7b2 5", "7b2r 5P 5", "7b2 7b1 7b2", "12b2~ 7~ 5~", "5 7s-2 9 7s2", "5 7H", "7s-2", "7b2rpm 0pm 0pm 3"];
check("tabs with bends, slides, vibrato and palm mutes are read", JSON.stringify(tab) === JSON.stringify(tabWant), JSON.stringify(tab));
// recorded guitar: the right string, stroke and pitch, and a fallback for what isn't recorded
const rec = await page.evaluate(() => {
  const g = window.__riffGym;
  const was = g.REC.clean;
  const fr = [0, 2, 5, 8, 11, 14, 17, 20];
  g.REC.clean = { down: { 6: fr, 3: fr }, up: { 6: fr }, mute: { 6: [0, 2, 5] }, power: { 6: [0, 2, 5] } };
  g.drills();
  const t = (e) => {
    const w = g.wholeChord(e) || g.wanted(e, e.n[0][0], e.n[0][1]);
    return w && `${w.key} ${(12 * Math.log2(w.k)).toFixed(0)}`;
  };
  const o = [
    t({ b: 0, st: "D", n: [[0, 6, 1]] }), t({ b: 0.5, st: "U", n: [[0, 0, 0]] }), t({ b: 0, st: "D", n: [[0, 1, 1]] }),
    t({ b: 0, st: "U", n: [[3, 7, 3]] }), t({ b: 0, st: "D", pm: true, n: [[0, 3, 1]] }), t({ b: 0, st: "D", n: [[1, 3, 1]] }),
    t({ b: 0, st: "D", n: [[0, 5, 1], [1, 7, 3], [2, 7, 4]] }), t({ b: 0, st: "D", n: [[0, 5, 1], [1, 7, 3], [2, 6, 2]] }),
  ];
  if (was) g.REC.clean = was;
  else delete g.REC.clean;
  return o;
});
const recWant = ["down-6-5 1", "up-6-0 0", "down-6-2 -1", "down-3-8 -1", "mute-6-2 1", null, "power-6-5 0", "down-6-5 0"];
check("recorded notes are chosen well", JSON.stringify(rec) === JSON.stringify(recWant), JSON.stringify(rec));
const lessons = await page.evaluate(() => {
  const g = window.__riffGym;
  const was = g.S.o.inst;
  const seen = new Set();
  const bad = [];
  let bass = 0;
  for (const inst of ["bass", "guitar"]) {
    g.S.o.inst = inst;
    g.mode("path");
    if (inst === "bass") bass = g.LS.length;
    for (const l of g.LS) {
      g.lesson(l);
      const c = g.cur;
      if (seen.has(l.id) || c.len % 4 || (!c.read && !c.jam && (!c.ev.length || !(c.goal >= 50))) || c.ev.some((e) => e.n.some(([s]) => !(s >= 0 && s < (inst === "bass" ? 4 : 6))))) bad.push(l.id);
      seen.add(l.id);
    }
  }
  g.S.o.inst = was;
  g.mode("path");
  return { bad, bass };
});
check("every step on both paths loads", !lessons.bad.length && lessons.bass === 61, `guitar ${music.steps}, bass ${lessons.bass} ${lessons.bad}`);

// ---- the tuner: a made-up instrument through a made-up input. The guitar is on the second channel, as on many interfaces
const pitch = await page.evaluate(() => {
  const g = window.__riffGym;
  let worst = 0;
  for (const sr of [44100, 48000, 96000])
    for (const hz of [23.12 * 1.335, 41.2, 55.3, 82.41, 97.1, 110, 146.83, 196, 246.94, 329.63, 350]) {
      const y = new Float32Array(sr > 60000 ? 16384 : 8192);
      // a weak fundamental and strong overtones, as from a bridge pickup
      for (let i = 0; i < y.length; i++) for (const [k, a] of [[1, 0.3], [2, 1], [3, 0.7], [4, 0.3]]) y[i] += 0.05 * a * Math.sin((2 * Math.PI * hz * k * i) / sr + k);
      const h = g.hear(y, sr);
      worst = Math.max(worst, h ? Math.abs(1200 * Math.log2(h / hz)) : 999);
    }
  return { worst, silence: g.hear(new Float32Array(8192), 48000), noise: g.hear(Float32Array.from({ length: 8192 }, () => Math.random() * 0.2 - 0.1), 48000) };
});
check("the tuner hears pitch exactly", pitch.worst < 1.5 && pitch.silence === null && pitch.noise === null, `worst ${pitch.worst.toFixed(2)} cents`);
await page.evaluate(() => {
  window.fake = { asked: [], cents: -30, midi: 45, deny: false };
  const md = navigator.mediaDevices ?? {};
  md.getUserMedia = async (c) => {
    window.fake.asked.push(c.audio.deviceId?.exact ?? "default");
    if (window.fake.deny) throw Object.assign(new Error("no"), { name: "NotAllowedError" });
    const ac = (window.fake.ac ??= new AudioContext());
    await ac.resume();
    const out = ac.createMediaStreamDestination();
    const m = ac.createChannelMerger(2);
    const o = (window.fake.o = ac.createOscillator());
    o.type = "triangle";
    window.fake.play = (midi, cents) => (o.frequency.value = 440 * 2 ** ((midi - 69 + cents / 100) / 12));
    window.fake.play(window.fake.midi, window.fake.cents);
    const v = ac.createGain();
    v.gain.value = 0.1;
    o.connect(v).connect(m, 0, 1);
    m.connect(out);
    o.start();
    return out.stream;
  };
  md.enumerateDevices = async () => [
    { kind: "audioinput", label: "Built-in Microphone", deviceId: "mic" },
    { kind: "audioinput", label: "USB Audio Interface", deviceId: "usb" },
    { kind: "audiooutput", label: "Speakers", deviceId: "out" },
  ];
  if (!navigator.mediaDevices) Object.defineProperty(navigator, "mediaDevices", { value: md });
});
const says = (t) => page.waitForFunction((x) => document.querySelector("#tnt").textContent.startsWith(x), t, { timeout: 8000 }).then(() => true, () => false);
await page.click("[data-m=prog]");
await page.click("#tno");
await page.click("#tnl");
const low = await says("Too low");
const heard = await page.textContent("#tnn");
await page.evaluate(() => window.fake.play(45, 1));
const tuned = await says("In tune");
check("it hears a low A string and then an in-tune one, on the second input", low && heard === "A" && tuned, `${heard}, ${await page.textContent("#tnt")}`);
await page.waitForFunction(() => document.querySelectorAll("#ptune .ok").length === 1);
const inputs = await page.$$eval("#tns option", (o) => o.map((x) => x.textContent));
await page.selectOption("#tns", "usb");
await page.waitForFunction(() => window.fake.asked.length === 2 && document.querySelector("#tnl").textContent === "Stop listening");
check("an audio interface can be picked, and is remembered", inputs.join() === "Built-in Microphone,USB Audio Interface" && (await page.evaluate(() => window.fake.asked[1] === "usb" && window.__riffGym.S.o.mic === "usb")), inputs.join(", "));
await page.click("#go");
check("playing turns the listening off", (await page.textContent("#tnl")) === "Listen" && !(await page.isVisible("#tnd")));
await page.waitForFunction(() => document.querySelector("#go").textContent === "Stop");
await page.click("#go");
await page.evaluate(() => (window.fake.deny = true));
await page.click("#tnl");
check("a blocked microphone is explained", await says("The browser blocked"));
await page.click("#tno");
check("the tuner closes", !(await page.isVisible("#tnr")));

// ---- the path: play, rate, move on, remember
await page.evaluate(() => localStorage.removeItem("riff-gym"));
await page.reload();
await page.waitForFunction(() => window.__riffGym);
check("a new visitor starts at step 1", (await text("#dl")).startsWith("Step 1:"));
await page.click("#pok");
await page.click("#pok");
await page.fill("#bpm", "60");
await page.press("#bpm", "Enter");
await page.click("#go");
await page.waitForFunction(() => document.querySelector("#go").textContent === "Stop");
check("the recordings load", await page.evaluate(() => Object.keys(window.__riffGym.VB.clean.n).length === 17));
await page.waitForTimeout(9500);
await page.click("#go");
await page.click('#rate [data-r="2"]');
check("rating it clean finishes the step", (await text("#pst")).startsWith("Done"), await text("#pcnt"));
await page.reload();
await page.waitForFunction(() => window.__riffGym);
check("progress survives a reload", (await text("#pcnt")).startsWith("3 of"));

// ---- the other tabs
await page.click("[data-m=scale]");
await page.selectOption("#ck", "4");
await page.selectOption("#cs", "blues");
check("scales", (await text("#dn")) === "E blues");
await page.click("[data-m=chord]");
await page.selectOption("#hs", "camp");
await page.selectOption('#cbx [data-i="3"] [data-k=v]', "own");
await page.fill('#cbx [data-i="3"] [data-k=own]', "x32030");
await page.press('#cbx [data-i="3"] [data-k=own]', "Enter");
check("a typed chord gets its name", (await text("#dn")).endsWith("Cadd9"), await text("#dn"));
check("next-chord ideas appear", (await page.locator("#ns > div").count()) === 6);
check("a custom chord lists its related chords", (await text("#relt")) === "More chords that go with Cadd9", `${await page.locator("#relg button").count()} chords`);
const shown = () => page.evaluate(() => {
  const r = document.querySelector("#rel").getBoundingClientRect();
  return !document.querySelector("#rel").hidden && r.top > 40 && r.top < innerHeight / 2;
});
const taps = [];
for (let i = 0; i < 2; i++) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.click('#cbx [data-i="3"] [data-a=rel]');
  await page.waitForTimeout(1000);
  taps.push(await shown());
}
await page.click('#cbx [data-i="0"] [data-a=rel]');
taps.push((await text("#relt")) === "More chords that go with G");
check("every tap on related chords shows them", taps.every(Boolean) && !(await page.locator("#cbx [data-a=rel][aria-pressed]").count()), taps.join());
const wide = await page.evaluate(() => Math.round(document.querySelector("#ns svg").getBoundingClientRect().width));
check("the ideas for the next chord are drawn large", wide >= 140, `${wide}px`);
await page.click('#cbx [data-i="3"] [data-a=del]');
check("a custom chord can be deleted", (await text("#dn")) === "G, D, Em");
await page.click("[data-m=mine]");
await page.fill("#mt", "e|-----5-8-|\nB|-5-8-----|\nG|---------|\nD|---------|\nA|---------|\nE|---------|");
await page.waitForTimeout(400);
check("a pasted tab is read", (await text("#mm")).startsWith("4 notes"));
// bend, shake and slide without typing
const twice = await page.evaluate(() => [...document.querySelectorAll(".riff-gym [id]")].map((e) => e.id).filter((id, i, a) => a.indexOf(id) !== i));
check("no two parts share an id", !twice.length, twice.join(" "));
check("the tab buttons say what they do", (await text("#thammer")) === "Hammer to the next");
await page.click("#mx");
const tap = (s, f) => page.evaluate(([a, b]) => document.querySelector(`#ed [data-s="${a}"][data-f="${b}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), [s, f]);
await tap(3, 7);
await page.click("#tbend");
await page.click("#tshake");
await page.click("#tslide");
await tap(3, 9);
await page.click("#thammer");
await tap(3, 7);
const typed = (await page.inputValue("#mt")).split("\n");
check("tab buttons write bends, vibrato, slides and pull-offs", typed[2] === "G|-7b~/9p7" && new Set(typed.map((l) => l.length)).size === 1, typed[2]);
await page.click("#mu");
check("undo takes the last note back", (await page.inputValue("#mt")).split("\n")[2].startsWith("G|-7b~/9"), (await page.inputValue("#mt")).split("\n")[2]);

// loop and the space bar
const go = () => page.innerText("#go").then((t) => t.toLowerCase().split("\n")[0]);
const running = (t) => page.waitForFunction((x) => document.querySelector("#go").textContent === x, t, { timeout: 15000 });
await page.click("[data-m=lick]");
check("loop starts off", (await page.textContent("#loop")) === "Loop off");
await page.fill("#bpm", "240");
await page.press("#bpm", "Space");
await running("Stop");
check("the space bar starts it, even from the tempo box", (await page.inputValue("#bpm")) === "240", await go());
await running("Start");
check("it stops by itself after one time through", await page.isVisible("#rate"));
await page.click("#loop");
await page.fill("#bpm", "240");
await page.press("#bpm", "Space");
await running("Stop");
await page.waitForTimeout(6500);
check("with the loop on it keeps going", (await page.textContent("#go")) === "Stop", await page.textContent("#loop"));
await page.keyboard.press("Space");
check("the space bar stops it", (await page.textContent("#go")) === "Start");
await page.click("#loop");

// your own goal
const setGoal = async (v) => {
  await page.fill("#goal", String(v));
  await page.press("#goal", "Enter");
};
const lickNow = () => page.innerText('#lks [aria-current="true"] small');
const usual = await page.inputValue("#goal");
await setGoal(77);
check("a lick takes your own goal", (await lickNow()).endsWith("77") && (await page.isVisible("#goalr")), await lickNow());
await setGoal(9999);
const top = await page.inputValue("#goal");
await setGoal("");
check("a goal stays within reach, and an empty one changes nothing", top === "260" && (await page.inputValue("#goal")) === "260");
await page.click("#goalr");
check("and goes back to the usual one", (await page.inputValue("#goal")) === usual && !(await page.isVisible("#goalr")), usual);
await setGoal(88);
await page.click("[data-m=path]");
await page.locator("#plist details[open] [data-l]").last().click();
const stepsWere = await text("#pcnt");
await setGoal(41);
await page.reload();
await page.waitForFunction(() => window.__riffGym);
check("a step keeps its own goal after a reload", (await page.inputValue("#goal")) === "41" && (await page.innerText('#plist [aria-current="true"] small')).startsWith("41"));
await page.fill("#bpm", "42");
await page.press("#bpm", "Space");
await running("Stop");
await page.waitForTimeout(11500);
await page.click("#go");
await page.click('#rate [data-r="2"]');
const stepsAre = await text("#pcnt");
await setGoal(200);
check("reaching your own goal finishes the step, and raising it later doesn't undo that", stepsAre !== stepsWere && (await text("#pcnt")) === stepsAre, `${stepsWere} > ${stepsAre}`);

// progress to a file and back
const [file] = await Promise.all([page.waitForEvent("download"), page.click("#sx")]);
const saved = JSON.parse(readFileSync(await file.path(), "utf8"));
const before = await text("#pcnt");
await page.evaluate(() => localStorage.removeItem("riff-gym"));
await page.reload();
await page.waitForFunction(() => window.__riffGym);
const load = (o) => page.setInputFiles("#sf", { name: "p.json", mimeType: "application/json", buffer: Buffer.from(typeof o === "string" ? o : JSON.stringify(o)) });
await load("not a progress file");
await page.waitForFunction(() => document.querySelector("#sv").textContent.startsWith("That doesn"));
saved.docs.push({ id: "m-zz", data: { name: "<img src=x onerror=alert(1)>", tab: "e|-1-|", i: "guitar", ns: 6, b: 9, at: 5 } }, { id: "d-__proto__", data: { b: 9 } }, null, { id: "y-soon", data: { s: 5 } });
await load(saved);
await page.waitForFunction(() => document.querySelector("#sv").textContent.startsWith("Loaded"));
const goals = await page.evaluate(() => [Object.values(window.__riffGym.S.d).map((v) => v.g), Object.values(window.__riffGym.S.p).map((v) => v.g)].flat().filter(Boolean).join());
check("your goals are in the file too", goals === "88,200", goals);
const back = await page.evaluate(() => ({ steps: document.querySelector("#pcnt").textContent, b: window.__riffGym.S.m.zz.b, y: Object.keys(window.__riffGym.S.y), img: document.querySelectorAll(".riff-gym img").length }));
check("progress goes to a file and comes back", back.steps === before && back.steps.startsWith("4 of") && back.b === 2 && !back.y.includes("soon") && !back.img, `${back.steps}; ${await text("#sv")}`);
await page.click("[data-m=prog]");
check("drills", (await page.locator("#prog [data-d]").count()) === 64);

// choosing a lesson, a drill or a lick puts the practice panel right below the site's header
const landed = [];
for (const [m, pickAt, top] of [["path", "#plist details[open] [data-l]", "#ptop"], ["prog", "#prog details[open] [data-d]", "#dl"], ["lick", "#lks details[open] [data-k]", "#dl"]])
  for (const width of [1100, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.click(`[data-m=${m}]`);
    await page.locator(pickAt).last().click();
    await page.waitForTimeout(1200);
    const gap = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom, top);
    if (gap < 4 || gap > 40) landed.push(`${m} at ${width}: ${Math.round(gap)}`);
  }
await page.setViewportSize({ width: 1100, height: 1200 });
check("a chosen lesson starts at its progress line, not the app's header", !landed.length, landed.join("; "));
// one section at a time: the heading that was clicked opens, stays in place, and the others close
const folds = [];
for (const [m, id] of [["path", "plist"], ["prog", "prog"], ["lick", "lks"]]) {
  await page.click(`[data-m=${m}]`);
  for (const i of [3, 1, 4]) {
    const s = page.locator(`#${id} summary`).nth(i);
    await s.scrollIntoViewIfNeeded();
    const y = (await s.boundingBox()).y;
    await s.click();
    await page.waitForTimeout(150);
    const open = await page.$$eval(`#${id} details`, (a) => a.flatMap((d, k) => (d.open ? [k] : [])));
    const moved = Math.abs((await s.boundingBox()).y - y);
    if (open.join() !== String(i) || moved > 2) folds.push(`${id} ${i}: open ${open}, moved ${Math.round(moved)}`);
  }
  await page.locator(`#${id} summary`).nth(4).click();
  if (await page.locator(`#${id} details[open]`).count()) folds.push(`${id}: won't close`);
}
check("only one section is open at a time", !folds.length, folds.join("; "));

await page.click("[data-m=lick]");
check("licks tab", (await page.locator("#lks [data-k]").count()) === 58, await text("#dn"));

// ---- living inside the site
await page.click("#go");
await page.waitForFunction(() => document.querySelector("#go").textContent === "Stop");
await page.click('.site-nav a[href="/manuals"]');
await page.waitForURL("**/manuals");
await page.waitForTimeout(800);
check("leaving the page shuts the app down", await page.evaluate(() => !window.__riffGym && !document.querySelector(".riff-gym")));
await page.goBack();
await page.waitForFunction(() => window.__riffGym);
check("and coming back starts it again", (await text(".riff-gym h1")) === "riff gym");
const ink = () => page.evaluate(() => getComputedStyle(document.querySelector(".riff-gym h1")).color);
await page.evaluate(() => (document.documentElement.dataset.theme = "light"));
const light = await ink();
await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
check("it follows the theme toggle", light !== (await ink()), `${light} / ${await ink()}`);

const phone = await open({ viewport: { width: 360, height: 800 } });
for (const m of ["song", "prog", "lick", "scale", "chord", "mine", "path"]) {
  await phone.click(`.md[data-m=${m}]`);
  const w = await phone.evaluate(() => document.documentElement.scrollWidth);
  check(`fits a phone: ${m}`, w <= 360, w);
}
await page.goto(`${base}/projects`);
const said = await page.$$eval(".proj-riff [data-n]", (a) => a.map((x) => [x.dataset.n, parseInt(x.innerText)]));
check("the numbers on /projects are true", said.length === 4 && said.every(([k, v]) => music[k] === v), said.join(" "));
await page.click('.proj-riff a[href="/projects/riff-gym"]');
await page.waitForFunction(() => window.__riffGym);
check("and its button opens the app", (await text(".riff-gym h1")) === "riff gym");
check("no errors on the page", !errors.length, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(failed.length ? `\n${failed.length} of ${count} failed` : `\nall ${count} passed`);
process.exit(failed.length ? 1 : 0);
