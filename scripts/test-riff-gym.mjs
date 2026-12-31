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
  await page.waitForFunction(() => window.__riffGym);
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
    instruments: Object.keys(g.TUN).length,
  };
});
check("scales and chords are correct", !music.bad.length, `${music.positions} positions, ${music.shapes} shapes ${JSON.stringify(music.bad)}`);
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
check("a custom chord lists its related chords", (await text("#relt")) === "Chords related to Cadd9", `${await page.locator("#relg button").count()} chords`);
await page.click('#cbx [data-i="3"] [data-a=del]');
check("a custom chord can be deleted", (await text("#dn")) === "G, D, Em");
await page.click("[data-m=mine]");
await page.fill("#mt", "e|-----5-8-|\nB|-5-8-----|\nG|---------|\nD|---------|\nA|---------|\nE|---------|");
await page.waitForTimeout(400);
check("a pasted tab is read", (await text("#mm")).startsWith("4 notes"));
await page.click("[data-m=prog]");
check("drills", (await page.locator("#prog [data-d]").count()) === 29);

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
for (const m of ["path", "prog", "scale", "chord", "mine"]) {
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
