/** A check mark that draws itself when its card comes to the front. */
export function FinishCheck({ active }: { active: boolean }) {
  const draw = active ? "animate-draw motion-reduce:animate-none" : ""
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-14 sm:size-24 stroke-success"
      aria-hidden
    >
      <circle
        cx={24}
        cy={24}
        r={21}
        pathLength={1}
        strokeDasharray={1}
        className={draw}
      />
      <path
        d="M14 25l7 7 13-15"
        pathLength={1}
        strokeDasharray={1}
        className={`${draw} [animation-delay:600ms]`}
      />
    </svg>
  )
}

const COLORS = [
  "bg-primary",
  "bg-secondary",
  "bg-accent",
  "bg-success",
  "bg-warning",
]

// Spread evenly but irregularly, without random numbers, so every render
// gives the same pieces.
const PIECES = Array.from({ length: 70 }, (_, i) => {
  const a = (i * 0.618) % 1
  const b = (i * 0.755) % 1
  return {
    color: COLORS[i % COLORS.length],
    style: {
      "--confetti-x": `${Math.round((a - 0.5) * 110)}vw`,
      "--confetti-y": `${Math.round(-15 - b * 40)}vh`,
      "--confetti-turn": `${Math.round((b - 0.5) * 1800)}deg`,
      animationDelay: `calc(var(--confetti-delay) + ${Math.round(a * 150)}ms)`,
    } as React.CSSProperties,
  }
})

/** One burst of confetti. Give it a new key to play it again. */
export function Confetti({ delay = 350 }: { delay?: number }) {
  return (
    <div
      style={{ "--confetti-delay": `${delay}ms` } as React.CSSProperties}
      className="pointer-events-none absolute left-1/2 top-1/2 z-[9999] motion-reduce:hidden"
      data-testid="confetti"
      aria-hidden
    >
      {PIECES.map(({ color, style }, i) => (
        <span
          key={i}
          style={style}
          className={`absolute h-4 w-2 animate-confetti rounded-xs ${color}`}
        />
      ))}
    </div>
  )
}
