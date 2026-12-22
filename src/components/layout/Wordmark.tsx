// "ogarnij fizykę." The full stop is the green light of the studio: the same
// one that shines in the hero and in every 3D object. Size comes from the parent.
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold tracking-[-0.05em] [word-spacing:0.06em] whitespace-nowrap ${className}`}>
      ogarnij fizykę<span className="text-accent">.</span>
    </span>
  );
}
