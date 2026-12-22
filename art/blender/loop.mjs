// Turns rendered frames into a short looping video for the site.
//   node art/blender/loop.mjs <folder with 0000.png...> <out without extension> [size] [fps]
// Writes <out>.mp4 (H.264, plays everywhere) and <out>.av1.mp4 (about half the size).
// Video has no transparency, so frames are laid on the page colour.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { addBloom } from "./bloom.mjs";

const [folder, out, size = "960", fps = "30"] = process.argv.slice(2);
const frames = readdirSync(folder).filter((f) => f.endsWith(".png")).sort();
const temp = mkdtempSync(path.join(tmpdir(), "loop-"));

for (let i = 0; i < frames.length; i += 8) {
  await Promise.all(
    frames.slice(i, i + 8).map(async (frame) => {
      const { rgba, width, height } = await addBloom(path.join(folder, frame), Number(size));
      await sharp(rgba, { raw: { width, height, channels: 4 } })
        .flatten({ background: "#070908" })
        .png({ compressionLevel: 1 })
        .toFile(path.join(temp, frame));
    }),
  );
}

const input = ["-y", "-v", "error", "-framerate", fps, "-i", path.join(temp, "%04d.png")];
const color = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
const run = (args) => {
  const { status, stderr } = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (status) throw new Error(stderr);
};
run([...input, ...color, "-c:v", "libx264", "-preset", "veryslow", "-crf", "21", "-tune", "animation", "-movflags", "+faststart", `${out}.mp4`]);
run([...input, ...color, "-c:v", "libaom-av1", "-cpu-used", "5", "-crf", "32", "-b:v", "0", "-row-mt", "1", "-movflags", "+faststart", `${out}.av1.mp4`]);
rmSync(temp, { recursive: true });
