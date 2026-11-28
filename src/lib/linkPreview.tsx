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
const [bricolage, playfair, caveat, photo] = await Promise.all([
  readFile(join(assets, "fonts", "BricolageGrotesque-ExtraBold.ttf")),
  readFile(join(assets, "fonts", "PlayfairDisplay-SemiBoldItalic.ttf")),
  readFile(join(assets, "fonts", "Caveat-Bold.ttf")),
  readFile(join(process.cwd(), "public", "images", "tomek.jpg"), "base64"),
]);

// Same colors as the @theme tokens in globals.css
const INK = "#17181c";
const PAPER = "#faf6ee";

type Props = {
  eyebrow: string; // small sticker on top, e.g. "Dział 01 · Fundamenty"
  eyebrowColor: string; // its background
  title: string; // the big words
  accent: string; // a line in the serif italic of the thumbnails
  note: string; // handwritten in red pen at the bottom
};

// Squared paper, the title on the left, Tomek's polaroid on the right
export function linkPreview({ eyebrow, eyebrowColor, title, accent, note }: Props) {
  // Long topic names ("Indukcja elektromagnetyczna i prąd zmienny") get smaller letters
  const titleSize = title.length > 26 ? 66 : title.length > 15 ? 88 : 112;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: PAPER,
          backgroundImage:
            "linear-gradient(rgba(51,84,209,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(51,84,209,0.09) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          padding: "56px 64px",
          fontFamily: "Bricolage",
          color: INK,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 40 }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 64,
                height: 64,
                borderRadius: 16,
                border: `4px solid ${INK}`,
                backgroundColor: "#22c55e",
                boxShadow: `4px 4px 0 ${INK}`,
                fontSize: 28,
                letterSpacing: -1,
              }}
            >
              OG
            </div>
            <div style={{ fontSize: 34, letterSpacing: -1 }}>ogarnij fizykę</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", marginBottom: "auto" }}>
            <div style={{ display: "flex" }}>
              <div
                style={{
                  display: "flex",
                  padding: "6px 18px",
                  borderRadius: 999,
                  border: `3px solid ${INK}`,
                  backgroundColor: eyebrowColor,
                  fontSize: 24,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                {eyebrow}
              </div>
            </div>
            <div style={{ display: "flex", marginTop: 22, fontSize: titleSize, lineHeight: 0.95, letterSpacing: -4 }}>
              {title}
            </div>
            <div style={{ display: "flex", marginTop: 14, fontFamily: "Playfair", fontSize: 54 }}>{accent}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontFamily: "Caveat", fontSize: 44, color: "#d9412e", transform: "rotate(-2deg)" }}>
              {note}
            </div>
            <div style={{ display: "flex", fontSize: 26, color: "#5f6470" }}>ogarnijfizyke.pl</div>
          </div>
        </div>

        {/* Polaroid with tape */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "16px 16px 6px",
              backgroundColor: "#fffdf7",
              borderRadius: 8,
              boxShadow: "0 30px 60px -20px rgba(0,0,0,0.45)",
              transform: "rotate(4deg)",
            }}
          >
            {/* Plain <img>: next/og draws without a browser and knows no next/image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/jpeg;base64,${photo}`}
              width={300}
              height={340}
              style={{ objectFit: "cover", borderRadius: 4 }}
              alt=""
            />
            <div style={{ display: "flex", fontFamily: "Caveat", fontSize: 40, marginTop: 4 }}>Tomek Stolarczyk</div>
          </div>
        </div>
      </div>
    ),
    {
      ...linkPreviewSize,
      fonts: [
        { name: "Bricolage", data: bricolage, weight: 800, style: "normal" },
        { name: "Playfair", data: playfair, weight: 600, style: "italic" },
        { name: "Caveat", data: caveat, weight: 700, style: "normal" },
      ],
    },
  );
}
