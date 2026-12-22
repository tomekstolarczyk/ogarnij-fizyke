// Soft bloom around lights, added after Blender. Works on premultiplied colour,
// so it also lands on transparent pixels and the picture can lie on any dark background.
import sharp from "sharp";

export async function addBloom(input, size) {
  // ignoreIcc: Blender already saves sRGB, but sharp would convert a 16-bit PNG
  // to the wider Display P3 and our green would come out pale
  const { data, info } = await sharp(input, { ignoreIcc: true })
    .resize(size, size)
    .ensureAlpha()
    .toColourspace("srgb")
    .raw({ depth: "uchar" })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const pixels = width * height;

  // What glows: the green light fully, white highlights a little
  const bright = Buffer.alloc(pixels * 3);
  for (let i = 0; i < pixels; i++) {
    const a = data[i * 4 + 3] / 255;
    const [r, g, b] = [data[i * 4] * a, data[i * 4 + 1] * a, data[i * 4 + 2] * a];
    const green = Math.max(0, g - Math.max(r, b) - 60) / 90;
    const white = Math.max(0, Math.min(r, g, b) - 200) / 55;
    const weight = Math.min(1, green) + 0.35 * Math.min(1, white);
    bright[i * 3] = Math.min(255, r * weight);
    bright[i * 3 + 1] = Math.min(255, g * weight);
    bright[i * 3 + 2] = Math.min(255, b * weight);
  }
  const blur = (sigma) => sharp(bright, { raw: { width, height, channels: 3 } }).blur(sigma).raw().toBuffer();
  const [near, mid, far] = await Promise.all([blur(size * 0.004), blur(size * 0.014), blur(size * 0.045)]);

  const rgba = Buffer.alloc(pixels * 4);
  for (let i = 0; i < pixels; i++) {
    const a = data[i * 4 + 3] / 255;
    const rgb = [0, 1, 2].map((c) => {
      const bloom = near[i * 3 + c] * 0.1 + mid[i * 3 + c] * 0.28 + far[i * 3 + c] * 0.55;
      const base = data[i * 4 + c] * a;
      return 255 - ((255 - base) * (255 - Math.min(255, bloom))) / 255; // screen
    });
    // Alpha has to cover the light we have just added
    const alpha = Math.max(a, Math.max(...rgb) / 255);
    for (let c = 0; c < 3; c++) rgba[i * 4 + c] = alpha > 0 ? Math.min(255, rgb[c] / alpha) : 0;
    rgba[i * 4 + 3] = Math.round(alpha * 255);
  }
  return { rgba, width, height };
}
