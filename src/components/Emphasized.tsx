// Text where *word* is printed in the serif italic of the YouTube thumbnails,
// e.g. a topic's description: "Na razie nie pytamy *dlaczego*".
// split() with a capturing group keeps the matches, so every odd piece is
// one that was between the stars.
export default function Emphasized({ text }: { text: string }) {
  return text.split(/\*(.+?)\*/).map((piece, index) =>
    index % 2 === 1 ? (
      <em key={index} className="font-serif font-semibold text-foreground italic">
        {piece}
      </em>
    ) : (
      piece
    ),
  );
}
