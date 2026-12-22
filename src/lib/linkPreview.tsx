import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when someone pastes a link on Messenger, Instagram or
// Discord (an "Open Graph image"). next/og draws it from JSX at build time.
// It's not a browser: it knows only flexbox and inline styles (no Tailwind),
// and only the fonts we hand it, so they're read from src/assets/fonts.

export const linkPreviewSize = { width: 1200, height: 630 };

// Read once, when the module loads (files that never change)
const assets = join(process.cwd(), "src", "assets");
const [bricolage, playfair] = await Promise.all([
  readFile(join(assets, "fonts", "BricolageGrotesque-ExtraBold.ttf")),
  readFile(join(assets, "fonts", "PlayfairDisplay-SemiBoldItalic.ttf")),
]);

// Same colours as the @theme tokens in globals.css
const BACKGROUND = "#070908";
const FOREGROUND = "#f2efe7";
const MUTED = "#a7ada6";
const ACCENT = "#2ee66b";

type Props = {
  title: string; // the big words
  accent: string; // a line in serif italic under them
  note: string; // small, at the bottom
  artefact: string; // slug of the topic whose 3D object is on the right
};

// Black studio: words on the left, one 3D object on the right
export async function linkPreview({ title, accent, note, artefact }: Props) {
  // JPEGs on our exact black, made by art/blender/previews.mjs (next/og can't read WebP)
  const file = join(assets, "artefacts", `${artefact}.jpg`);
  const object = existsSync(file) ? await readFile(file, "base64") : null;

  // One long word ("Termodynamika") needs smaller letters than two short ones
  const longestWord = Math.max(...title.split(" ").map((word) => word.length));
  const titleSize = longestWord > 13 ? 84 : longestWord > 10 ? 98 : 116;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: BACKGROUND,
          color: FOREGROUND,
          fontFamily: "Bricolage",
          padding: "54px 64px",
        }}
      >
        {object && (
          // Plain <img>: next/og draws without a browser and knows no next/image
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`data:image/jpeg;base64,${object}`}
            width={620}
            height={620}
            style={{ position: "absolute", right: -20, top: 5 }}
            alt=""
          />
        )}
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div style={{ display: "flex", fontSize: 38, letterSpacing: -1.5 }}>
            ogarnij fizykę<span style={{ color: ACCENT }}>.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", marginBottom: "auto" }}>
            <div style={{ display: "flex", fontSize: titleSize, lineHeight: 0.94, letterSpacing: -5 }}>{title}</div>
            <div style={{ display: "flex", marginTop: 16, fontFamily: "Playfair", fontSize: 50, lineHeight: 1.1 }}>
              {accent}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: -0.5, color: MUTED }}>{note}</div>
        </div>
      </div>
    ),
    {
      ...linkPreviewSize,
      fonts: [
        { name: "Bricolage", data: bricolage, weight: 800, style: "normal" },
        { name: "Playfair", data: playfair, weight: 600, style: "italic" },
      ],
    },
  );
}
