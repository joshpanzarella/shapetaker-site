import fs from "node:fs";
import path from "node:path";

// Photos of the handheld. Drop a file into public/apotheca/photos/ named after its slot (.webp, .jpg, .jpeg,
// .png or .avif) and the pages use it on the next build; without one they show the screens Apotheca draws
// itself. Read at build time, so nothing breaks when a photo is missing.
//
//   hero    the RG40XXV running Apotheca, front on, on a plain dark surface, landscape. Shown at 4:3 (leave room
//           round the device): the home page's Apotheca door and the top of /projects/apotheca.
//   hands   the handheld in hands, playing, from slightly above, landscape. Shown at 3:2 beside "what's in it".
//   card    the SD card with the handheld or its box, landscape. Shown at 3:2 in the download box.
//   iphone  the iPhone in the Backbone running Apotheca, landscape. Shown at 16:9 in the iPhone strip.
//
// The same list is in the apotheca repository's docs/owner-todo.md ("Photos and videos for the website").
export type PhotoSlot = "hero" | "hands" | "card" | "iphone";

const endings = [".webp", ".jpg", ".jpeg", ".png", ".avif"];

export function apothecaPhoto(slot: PhotoSlot): string | null {
  const dir = path.join(process.cwd(), "public", "apotheca", "photos");
  for (const ending of endings) {
    if (fs.existsSync(path.join(dir, slot + ending))) return `/apotheca/photos/${slot}${ending}`;
  }
  return null;
}
