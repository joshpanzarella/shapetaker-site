#!/usr/bin/env node
// Reads Apotheca's numbers from its own repository and writes src/data/apotheca-facts.json, which the
// /projects/apotheca page imports. Nothing on that page is counted by hand: run this after Apotheca
// changes and commit the JSON (Cloudflare builds without the Apotheca repository).
//
//   node scripts/apotheca-facts.mjs [path to the apotheca checkout]   (default ../apotheca)
//
// Every number comes from the code the program is built from (the instrument table, the preset
// tables and data, the effect rows, the engine's limits). The effect families' order and types come
// from docs/manual.md's table and are checked against the effect rows in the code: the script stops
// if the two disagree, or if anything it looks for is not found, rather than write a wrong number.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, "..");
const repo = path.resolve(process.argv[2] ?? path.join(siteRoot, "..", "apotheca"));
const outFile = path.join(siteRoot, "src", "data", "apotheca-facts.json");

function read(rel) {
  const file = path.join(repo, rel);
  if (!fs.existsSync(file)) fail(`missing ${rel}`);
  return fs.readFileSync(file, "utf8");
}

function fail(message) {
  console.error(`apotheca-facts: ${message} (repository: ${repo})`);
  process.exit(1);
}

function constant(rel, name) {
  const match = read(rel).match(new RegExp(`constexpr int ${name}\\s*=\\s*(\\d+)`));
  if (!match) fail(`no ${name} in ${rel}`);
  return Number(match[1]);
}

// The lines between `const <type> <name>[] = {` and the `};` that closes it.
function tableBody(rel, opening) {
  const text = read(rel);
  const start = text.indexOf(opening);
  if (start < 0) fail(`no "${opening}" in ${rel}`);
  const end = text.indexOf("\n};", start);
  return text.slice(start + opening.length, end);
}

function countRows(rel, opening) {
  // A row starts a line with {"Name", ...
  return (tableBody(rel, opening).match(/^\s*\{\s*"/gm) ?? []).length;
}

function countLines(rel, pattern) {
  return (read(rel).match(pattern) ?? []).length;
}

// ---- The instruments, in the order a player picks them -------------------------------------------
const instrumentRows = [
  ...tableBody("app/instruments.cpp", "const InstrumentInfo kInstruments[] = {").matchAll(
    /\{TrackKind::(\w+),\s*"([^"]+)",\s*"[^"]*",\s*"([^"]+)",\s*"([^"]*)",\s*(?:true|false),\s*"(\w+)"/g
  ),
].map((m) => ({ kind: m[1], name: m[3], about: m[4], word: m[5] }));
if (instrumentRows.length < 5) fail("could not read the instrument table");

// Each synth's own presets (the engine's table) and the ones added in app/presets/<word>.inc.
const enginePresets = {
  phazed: () => countRows("third_party/easycz/dsp/cz_presets.c", "const cz_preset_t cz_presets[] = {"),
  jaxep: () => countRows("engine/src/jx3p.cpp", "const Preset kPresets[] = {"),
  fm6: () => constant("engine/src/fm6/roms.hpp", "kRomVoices"),
  physic: () => countRows("engine/src/physic.cpp", "const Preset kPresets[] = {"),
  acid: () => countRows("engine/src/acid.cpp", "const Preset kPresets[] = {"),
  cloud: () => countRows("engine/src/cloud.cpp", "const Preset kPresets[] = {"),
  morph: () => countRows("engine/src/morph.cpp", "const Preset kPresets[] = {"),
};

const instruments = instrumentRows.map((row) => {
  const entry = { name: row.name, word: row.word, about: row.about };
  if (enginePresets[row.word]) {
    const own = enginePresets[row.word]();
    const added = countLines(`app/presets/${row.word}.inc`, /^new /gm);
    entry.presets = own + added;
  }
  return entry;
});
for (const word of Object.keys(enginePresets)) {
  if (!instruments.some((i) => i.word === word)) fail(`the instrument table has no ${word}`);
}
const synths = instruments.filter((i) => i.presets !== undefined);
const synthPresets = synths.reduce((sum, i) => sum + i.presets, 0);

// ---- The drum kit ---------------------------------------------------------------------------------
const modelEnum = read("engine/include/apotheca/drum_synth.hpp").match(/enum Model \{([^}]*)\}/);
if (!modelEnum) fail("no drum synth Model enum");
const drumModels = modelEnum[1]
  .split(",")
  .map((s) => s.trim())
  .filter((s) => s && s !== "kNone = 0" && s !== "kModels").length;
const drums = {
  lanes: constant("engine/include/apotheca/drums.hpp", "kDrumLanes"),
  synthModels: drumModels,
  namedVoices: countLines("app/presets/drumvoices.inc", /^voice /gm),
  kits: countRows("app/kits.cpp", "const Recipe kRecipes[] = {"),
};

// ---- Effects: the manual's family table, checked against each effect's row in the code -----------
const manual = read("docs/manual.md");
const familyTable = manual.match(/\| Family \| Types \|\n\| --- \| --- \|\n((?:\|.*\|\n)+)/);
if (!familyTable) fail("no effect family table in docs/manual.md");
const families = familyTable[1]
  .trim()
  .split("\n")
  .map((line) => {
    const [, family, types] = line.split("|").map((s) => s.trim());
    return { name: family, types: types.split(",").map((t) => t.replace(/\*/g, "").trim()) };
  });

const fxDir = path.join(repo, "engine", "src", "fx");
const familyOfRow = {};
for (const file of fs.readdirSync(fxDir).filter((f) => f.endsWith(".cpp"))) {
  for (const m of fs.readFileSync(path.join(fxDir, file), "utf8").matchAll(/EffectFamily::(\w+)/g)) {
    const family = m[1].toUpperCase();
    familyOfRow[family] = (familyOfRow[family] ?? 0) + 1;
  }
}
for (const family of families) {
  if (familyOfRow[family.name] !== family.types.length) {
    fail(`the manual gives ${family.name} ${family.types.length} types, the code ${familyOfRow[family.name] ?? 0}`);
  }
}
if (Object.keys(familyOfRow).length !== families.length) fail("the code has a family the manual does not list");
const effectTypes = families.reduce((sum, f) => sum + f.types.length, 0);

// ---- The song -------------------------------------------------------------------------------------
const engineHpp = "engine/include/apotheca/engine.hpp";
const song = {
  tracks: constant(engineHpp, "kNumTracks"),
  scenes: constant(engineHpp, "kMaxScenes"),
  barsPerCell: constant(engineHpp, "kMaxBars"),
  effectSlotsPerTrack: constant(engineHpp, "kTrackSlots"),
  masterEffects: 2, // checked below against the manual's "the two effects on everything"
  modsPerTrack: constant("engine/include/apotheca/mod_rule.hpp", "kModsPerTrack"),
  undoSteps: constant("app/session.hpp", "kUndoLevels"),
  stepsPerBar: 16,
};
if (!manual.includes("**MASTER**: the two effects on everything")) fail("the master no longer has two effects");
if (!manual.includes("One value a step (16 a bar")) fail("automation is no longer 16 steps a bar");

const chordPacks = countLines("app/chord_packs.inc", /R"pack\(/g);
const themes = constant("app/session.hpp", "kThemeCount");

let commit = "";
try {
  commit = execFileSync("git", ["-C", repo, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
} catch {
  // not a git checkout: leave it out
}

const facts = {
  generated: "by scripts/apotheca-facts.mjs from the apotheca repository; do not edit",
  source: commit ? `apotheca@${commit}` : "apotheca",
  instruments,
  synthCount: synths.length,
  synthPresets,
  drums,
  effects: { families, familyCount: families.length, typeCount: effectTypes },
  song,
  chordPacks,
  themes,
};

fs.writeFileSync(outFile, `${JSON.stringify(facts, null, 1)}\n`);
console.log(
  `apotheca-facts: ${instruments.length} instruments (${synths.length} synths, ${synthPresets} presets), ` +
    `${families.length} effect families, ${effectTypes} types, ${song.tracks} tracks, ${song.scenes} scenes, ` +
    `${drums.synthModels} drum models, ${drums.kits} kits, ${chordPacks} chord packs -> ${path.relative(siteRoot, outFile)}`
);
