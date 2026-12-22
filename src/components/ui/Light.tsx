// The site's one signal, used everywhere the same way: a green light is on
// when something is there (a recorded topic, a watched film), an empty ring
// means it is still being made.
export default function Light({ isOn, className = "size-2.5" }: { isOn: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full transition-all duration-500 ${
        isOn ? "bg-accent shadow-[0_0_14px_var(--color-accent)]" : "border-[1.5px] border-faint"
      } ${className}`}
    />
  );
}
