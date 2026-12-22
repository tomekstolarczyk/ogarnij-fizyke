// Small JPEGs of the finished stills on the page's black, for link previews
// (src/lib/linkPreview.tsx). Run after rendering:
//   node art/blender/previews.mjs
import { readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

for (const file of readdirSync("public/artefacts").filter((name) => name.endsWith(".webp"))) {
  await sharp(path.join("public/artefacts", file))
    .resize(620, 620)
    .flatten({ background: "#070908" })
    .jpeg({ quality: 86 })
    .toFile(path.join("src/assets/artefacts", file.replace(".webp", ".jpg")));
}
