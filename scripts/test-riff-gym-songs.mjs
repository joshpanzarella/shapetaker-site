// Checks the songs in Riff Gym: the notes, and the player. Start the site first (npm run dev), then: node scripts/test-riff-gym-songs.mjs
// In Safari's engine: BROWSER=webkit node scripts/test-riff-gym-songs.mjs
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

// songs: every part of every song has whole bars, notes a hand can reach, and agrees with its chords
const songs = await page.evaluate(() => {
  const g = window.__riffGym;
  const pc = (m) => ((m % 12) + 12) % 12;
  const bad = [];
  let parts = 0;
  let notes = 0;
  const was = g.S.o.inst;
  for (const inst of ["guitar", "bass"]) {
    g.S.o.inst = inst;
    g.drills();
    const T = g.STD[inst === "bass" ? 4 : 6];
    g.SONGS.forEach((s, i) => {
      for (const w of inst === "bass" ? ["b"] : ["r", "l"]) {
        parts++;
        const full = g.songDrill(s.id, w);
        if ((full.len * 60) / s.bpm < 100) bad.push([s.id, "short"]);
        for (const n of full.song.names) if (!n.name || n.b % 4 || n.len % 4) bad.push([s.id, "section", n.name]);
        for (const t of new Set(full.prog.c.map((c) => c.t))) if (w === "r" && !full.song.shapes[t]) bad.push([s.id, "no picture", t]);
        // each section on its own, so a wrong length can't hide behind the next one
        for (const k in s.parts) {
          g.SONGS[i] = { ...s, order: [["x", k]] };
          const d = g.songDrill(s.id, w);
          g.SONGS[i] = s;
          const bars = s.parts[k].ch.split(" ").length * 4;
          const last = d.ev.at(-1);
          if (d.len !== bars || (last && last.b + last.d > bars + 1e-6)) bad.push([s.id, w, k, "bars", d.len, bars]);
          d.ev.forEach((e, j) => {
            notes++;
            const at = [s.id, w, k, `bar ${Math.floor(e.b / 4 + 1e-6) + 1}`];
            const chord = (x) => d.prog.c[Math.floor(x.b / 4 + 1e-6)];
            const c = chord(e);
            const own = new Set(g.CQ[c.q].map((x) => pc(c.r + x)));
            const low = ([x, f]) => pc(T[x] + f);
            if (e.n.length > 2 && e.n.some((x) => !own.has(low(x)))) bad.push([...at, "wrong chord"]);
            if (e.n.some(([, f, x]) => (f === 0) !== (x === 0) || f > 22) || new Set(e.n.map((x) => x[0])).size !== e.n.length) bad.push([...at, "finger"]);
            const near = (x) => new Set([...g.CQ[x.q], 2, 9, ...(x.q === "" ? [11] : [])].map((y) => pc(x.r + y)));
            const nx = d.ev[j + 1];
            const me = pc(low(e.n[0]) + Math.round(e.bd || 0));
            const leans = nx && near(chord(nx)).has(low(nx.n[0])) && Math.min(pc(low(nx.n[0]) - me), pc(me - low(nx.n[0]))) <= 2;
            if (e.d >= 1 && !near(c).has(me) && !leans) bad.push([...at, "long note"]);
            const p = d.ev[j - 1];
            if (/[HP]/.test(e.st) && (!p || p.n[0][0] !== e.n[0][0] || (e.st === "H") !== e.n[0][1] > p.n[0][1])) bad.push([...at, "slur"]);
            const hand = ([, f, x]) => f - x;
            if (p && e.st !== "T" && p.st !== "T" && e.n[0][1] && p.n[0][1] && e.b - p.b < 0.4 && Math.abs(hand(e.n[0]) - hand(p.n[0])) > 2) bad.push([...at, "jump"]);
          });
        }
      }
    });
  }
  g.S.o.inst = was;
  g.drills();
  return { parts, notes, bad: bad.slice(0, 6) };
});
check("songs fit the hand and the chords", songs.parts === 18 && songs.notes > 3000 && !songs.bad.length, `${songs.parts} parts, ${songs.notes} notes ${JSON.stringify(songs.bad)}`);
// ---- songs
await page.click(".md[data-m=song]");
await page.waitForSelector("#now svg");
const beat = () => page.evaluate(() => window.__riffGym.where());
const going = async () => (await page.textContent("#go")) === "Stop";
check("songs tab", (await page.locator("#sgs [data-k]").count()) === 6 && (await page.locator("#now svg").count()) === 2);
await page.fill("#seek", "40");
await page.click("#go");
await page.waitForFunction(() => document.querySelector("#go").textContent === "Stop");
await page.waitForFunction(() => window.__riffGym.where() > 41, null, { timeout: 9000 });
check("a song starts where you put it", (await beat()) < 46 && (await text("#seekt")).startsWith("Verse 1, bar 11"), await text("#seekt"));
const wasAt = await beat();
await page.click("#spd [data-p='50']");
const slowAt = await beat();
await page.waitForTimeout(1000);
const run = (await beat()) - slowAt;
check("it slows down without stopping", (await going()) && slowAt - wasAt < 1.5 && slowAt >= wasAt && run > 0.5 && run < 1.05, `${wasAt.toFixed(1)} > ${slowAt.toFixed(1)}, then ${run.toFixed(2)} beats a second`);
const box = await page.locator("#roll").boundingBox();
await page.mouse.move(box.x + 300, box.y + 100);
await page.mouse.down();
const heldAt = await beat();
await page.mouse.move(box.x + 700, box.y + 100, { steps: 5 });
const dragged = await beat();
await page.waitForTimeout(400);
const still = (await beat()) === dragged;
await page.mouse.up();
await page.waitForTimeout(700);
const after = await beat();
check("dragging the tab moves through the song, and it carries on when let go", heldAt - dragged > 3 && still && after > dragged && after < dragged + 2 && (await going()), `${heldAt.toFixed(1)} > ${dragged.toFixed(1)} > ${after.toFixed(1)}`);
await page.click("#go");
const rested = await beat();
check("stopping keeps your place, at the start of the bar", rested > 0 && rested % 4 === 0 && !(await page.isVisible("#rate")), rested);
await page.click("#secs button:has-text('Chorus 1')");
const part = await page.evaluate(() => ({ sec: window.__riffGym.sec.join(), len: window.__riffGym.vw.len, others: window.__riffGym.vw.oth.length }));
check("a part of the song can be picked, and loops by itself", part.sec === "13,20" && part.len === 32 && part.others > 40 && !(await page.isVisible("#loop")), JSON.stringify(part));
await page.fill("#seek", "31");
await page.click("#spd [data-p='100']");
await page.click("#go");
await page.waitForFunction(() => window.__riffGym.where() > 1 && window.__riffGym.where() < 10, null, { timeout: 12000 });
check("the loop comes round", await going());
await page.click("#go");
await page.click("#part [data-p=l]");
await page.waitForFunction(() => !document.querySelector("#now svg"));
check("the lead part shows the neck", (await page.isVisible("#fb")) && !(await page.locator("#now svg").count()) && (await page.evaluate(() => window.__riffGym.sec.join())) === "1,57");
await page.click("#wtab summary");
await page.waitForSelector("#wt2 pre");
check("the tab is written out, each section once", (await page.locator("#wt2 h4").count()) === 4 && (await page.locator("#wt2 pre").count()) === 29 && !/undefined|NaN/.test(await text("#wt2")), await page.locator("#wt2 h4").allInnerTexts().then((a) => a.join("; ")));
await page.click("#wtab summary");
await page.fill("#seek", "224");
await page.click("#go");
await page.waitForFunction(() => document.querySelector("#go").textContent === "Stop");
await page.waitForFunction(() => document.querySelector("#go").textContent === "Start", null, { timeout: 15000 });
check("it stops at the end and goes back to the start, and part of a song isn't rated", (await beat()) === 0 && !(await page.isVisible("#rate")));
// what comes out: every player is heard, and the loudest song leaves some room
const loud = await page.evaluate(async () => {
  const g = window.__riffGym;
  const out = [];
  const an = g.ac.createAnalyser();
  an.fftSize = 32768;
  g.out.connect(an);
  const y = new Float32Array(an.fftSize);
  const listen = async (set) => {
    Object.assign(g.S.o, { gtr: false, oth: false, bk: false, click: false }, set);
    g.seek(68);
    await new Promise((r) => setTimeout(r, 1100));
    an.getFloatTimeDomainData(y);
    let top = 0;
    let sum = 0;
    for (const v of y) {
      top = Math.max(top, Math.abs(v));
      sum += v * v;
    }
    return [Math.sqrt(sum / y.length), top];
  };
  g.song("lantern", "r");
  document.querySelector("#go").click();
  while (document.querySelector("#go").textContent !== "Stop") await new Promise((r) => setTimeout(r, 50));
  for (const set of [{}, { gtr: true }, { oth: true }, { bk: true }, { gtr: true, oth: true, bk: true, click: true }]) out.push(await listen(set));
  document.querySelector("#go").click();
  Object.assign(g.S.o, { gtr: true, oth: true, bk: true, click: true });
  return out;
});
const [none, me, other, band, all] = loud;
check("you, the other guitar and the band are all heard", none[0] < 0.002 && [me, other, band].every((x) => x[0] > 0.01) && all[1] < 1, loud.map((x) => `${x[0].toFixed(3)}/${x[1].toFixed(2)}`).join(" "));
await page.click("#sets");
await page.selectOption("#oi", "bass");
check("a bass player gets the bass part", (await page.evaluate(() => window.__riffGym.cur.id)) === "sg-lantern-b" && !(await page.isVisible("#part")));
await page.selectOption("#oi", "guitar");
await page.click(".md[data-m=lick]");
check("the setup drawer closes by itself", !(await page.isVisible("#oi")));

check("no errors on the page", !errors.length, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(failed.length ? `\n${failed.length} of ${count} failed` : `\nall ${count} passed`);
process.exit(failed.length ? 1 : 0);
