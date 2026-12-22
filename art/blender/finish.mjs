// Finishes a still: bloom, then a WebP with transparency.
//   node art/blender/finish.mjs <render.png> <out.webp> [size]
import sharp from "sharp";
import { addBloom } from "./bloom.mjs";

const [input, output, sizeArg] = process.argv.slice(2);
const size = Number(sizeArg ?? (await sharp(input).metadata()).width);
const { rgba, width, height } = await addBloom(input, size);
await sharp(rgba, { raw: { width, height, channels: 4 } })
  .webp({ quality: 90, alphaQuality: 95, effort: 5, smartSubsample: true })
  .toFile(output);
