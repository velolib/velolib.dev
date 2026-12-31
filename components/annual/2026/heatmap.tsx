import { edition } from "./data"

const CELL = 10
const DAY_MS = 86_400_000
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Every day of the year, Monday-first, as {day, col, row}. */
export function calendar(year: number) {
  const jan1 = Date.UTC(year, 0, 1)
  const offset = (new Date(jan1).getUTCDay() + 6) % 7
  const days: { day: string; col: number; row: number }[] = []
  for (let t = jan1; new Date(t).getUTCFullYear() === year; t += DAY_MS) {
    const i = (t - jan1) / DAY_MS + offset
    days.push({ day: new Date(t).toISOString().slice(0, 10), col: Math.floor(i / 7), row: i % 7 })
  }
  return days
}

export function longestStreak(days: string[], active: Set<string>) {
  let best = 0
  let run = 0
  for (const day of days) {
    run = active.has(day) ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

export function Heatmap({
  label,
  values,
  steps,
  ink,
}: {
  label: string
  values: Record<string, number>
  /** Lower bounds for ink levels 1–4. */
  steps: number[]
  ink: string
}) {
  const days = calendar(edition.year)
  const cols = days.at(-1)!.col + 1
  const level = (v: number) => steps.filter((s) => v >= s).length
  return (
    <svg
      viewBox={`0 -12 ${cols * CELL} ${7 * CELL + 12}`}
      className="heatmap"
      role="img"
      aria-label={label}
    >
      {MONTHS.map((m, i) => {
        const first = days.find((d) => d.day.slice(5, 7) === String(i + 1).padStart(2, "0"))!
        return (
          <text key={m} x={first.col * CELL} y={-4} className="heatmap-month">
            {m}
          </text>
        )
      })}
      {days.map(({ day, col, row }) => {
        const l = level(values[day] ?? 0)
        return (
          <rect
            key={day}
            x={col * CELL + 1}
            y={row * CELL + 1}
            width={CELL - 2}
            height={CELL - 2}
            rx={1.6}
            fill={l === 0 ? "var(--paper-shade)" : ink}
            fillOpacity={l === 0 ? 1 : 0.25 + l * 0.1875}
          >
            <title>{`${day}: ${values[day] ?? 0}`}</title>
          </rect>
        )
      })}
    </svg>
  )
}
