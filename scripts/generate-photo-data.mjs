// Which handheld photos are in public/apotheca/photos/ (src/lib/apotheca-photos.ts lists the slots), written to
// src/data/apotheca-photos.json before each build, so the pages never read the disk while they render (a
// Cloudflare Worker has none).
import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "public", "apotheca", "photos");
const out = path.join(process.cwd(), "src", "data", "apotheca-photos.json");
const slots = ["hero", "hands", "card", "iphone"];
const endings = [".webp", ".jpg", ".jpeg", ".png", ".avif"];
const found = {};
for (const slot of slots) {
  for (const ending of endings) {
    if (fs.existsSync(path.join(dir, slot + ending))) {
      found[slot] = `/apotheca/photos/${slot}${ending}`;
      break;
    }
  }
}
fs.writeFileSync(out, JSON.stringify(found, null, 2) + "\n");
console.log(`photos: ${Object.keys(found).length ? Object.keys(found).join(", ") : "none yet"}`);
