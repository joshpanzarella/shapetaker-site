// Checks Riff Gym in a real browser. Start the site first (npm run dev), then: node scripts/test-riff-gym.mjs
// Another address: node scripts/test-riff-gym.mjs http://localhost:3001
// Needs the dev server: the music checks use window.__riffGym, which production builds leave out.
// In Safari's engine: BROWSER=webkit node scripts/test-riff-gym.mjs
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
      if (l.len % 4 || (l.len / 4) % l.prog.c.length) bad.push([l.id, "bars", l.len]);
      const last = l.ev.at(-1);
      if (last.b + last.d > l.len + 1e-6) bad.push([l.id, "too long"]);
      l.ev.forEach((e, i) => {
        const c = l.prog.c[Math.floor(e.b / 4) % l.prog.c.length];
        const tones = new Set(g.CQ[c.q].map((x) => pc(c.r + x)));
        for (const x of c.q === "" ? [2, 9, 11] : [2, 9]) tones.add(pc(c.r + x));
        const at = pc(T[e.n[0][0]] + e.n[0][1] + Math.round(e.bd));
        // a long note may also lean on the chord, as long as it then steps onto it
        const nx = l.ev[i + 1];
        const to = nx && pc(T[nx.n[0][0]] + nx.n[0][1]);
        const leans = nx && tones.has(to) && Math.min(pc(to - at), pc(at - to)) <= 2;
        if (e.d >= 1 && !tones.has(at) && !leans) bad.push([l.id, `bar ${Math.floor(e.b / 4) + 1}`, c.t, `${e.n[0]}`]);
        if (e.sl && !e.from) bad.push([l.id, "slide from nowhere"]);
        const p = l.ev[i - 1];
        if ((e.st === "H" || e.st === "P") && (!p || p.n[0][0] !== e.n[0][0] || (e.st === "H") !== e.n[0][1] > p.n[0][1])) bad.push([l.id, "slur", `${e.n[0]}`]);
        // the hand sits where the index finger would be: it may move a fret or two between neighbors, no more
        const hand = ([, f, k]) => f - k;
        if (p && e.n[0][1] && p.n[0][1] && e.b - p.b < 0.4 && Math.abs(hand(e.n[0]) - hand(p.n[0])) > 2) bad.push([l.id, "jump", `${p.n[0]} to ${e.n[0]}`]);
      });
    }
  }
  g.S.o.inst = was;
  g.drills();
  return { n, bad };
});
check("licks fit the hand and the chords", licks.n === 24 && !licks.bad.length, `${licks.n} licks ${JSON.stringify(licks.bad)}`);
const lessons = await page.evaluate(() => {
  const g = window.__riffGym;
  return g.LS.filter((l) => {
    g.lesson(l);
    return g.cur.len % 4 || (!g.cur.read && !g.cur.jam && !g.cur.ev.length);
  }).map((l) => l.id);
});
check("every step on the path loads", !lessons.length, `${music.steps} steps ${lessons}`);

// ---- the path: play, rate, move on, remember
await page.evaluate(() => localStorage.removeItem("riff-gym"));
await page.reload();
await page.waitForFunction(() => window.__riffGym);
check("a new visitor starts at step 1", (await text("#dl")).startsWith("Step 1 of"));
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
await page.click('#cbx [data-i="3"] [data-a=del]');
check("a custom chord can be deleted", (await text("#dn")) === "G, D, Em");
await page.click("[data-m=mine]");
await page.fill("#mt", "e|-----5-8-|\nB|-5-8-----|\nG|---------|\nD|---------|\nA|---------|\nE|---------|");
await page.waitForTimeout(400);
check("a pasted tab is read", (await text("#mm")).startsWith("4 notes"));
await page.click("[data-m=prog]");
check("drills", (await page.locator("#prog [data-d]").count()) === 29);

await page.click("[data-m=lick]");
check("licks tab", (await page.locator("#lks [data-k]").count()) === 18, await text("#dn"));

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
for (const m of ["path", "prog", "lick", "scale", "chord", "mine"]) {
  await phone.click(`[data-m=${m}]`);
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
