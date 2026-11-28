import katex from "katex";
import "katex/dist/katex.min.css"; // fonts and layout for rendered formulas

type Props = {
  tex: string; // LaTeX, e.g. "s = v_0 t"
  display?: boolean; // true: centered on its own line, like $$...$$
};

// One formula outside the book (e.g. on the landing page). KaTeX turns the
// LaTeX into HTML here, on the server, at build time: the browser gets
// finished HTML and no JavaScript.
// dangerouslySetInnerHTML: React escapes strings by default, so HTML coming
// as text needs this escape hatch. Safe here, because the input is always a
// formula written in our own code, never something a visitor typed.
export default function Formula({ tex, display = false }: Props) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: true });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
