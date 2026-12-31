/** Activity by hour of day as 24 thin, round-capped bars, 00:00 on the left. */
export function HourStrip({ values, ink, label, unit }: { values: number[]; ink: string; label: string; unit: string }) {
  const max = Math.max(...values, 1)
  const peak = values.indexOf(max)
  const W = 10
  const H = 30
  return (
    <svg viewBox={`0 0 ${24 * W} ${H + 12}`} className="hour-strip" role="img" aria-label={label}>
      <line x1={0} x2={24 * W} y1={H} y2={H} className="hour-strip-base" />
      {values.map((v, h) => {
        const len = Math.max((H - 3) * (v / max), v > 0 ? 3 : 0)
        return (
          <line
            key={h}
            x1={h * W + W / 2}
            x2={h * W + W / 2}
            y1={H - 1.5}
            y2={H - Math.max(len - 1.5, 0) - 1.5}
            stroke={ink}
            strokeWidth={4.4}
            strokeLinecap="round"
            opacity={h === peak ? 1 : 0.7}
          >
            <title>{`${String(h).padStart(2, "0")}:00: ${v.toLocaleString("en-US")} ${unit}`}</title>
          </line>
        )
      })}
      {[0, 6, 12, 18].map((h) => (
        <text key={h} x={h * W + W / 2} y={H + 10} textAnchor="middle" className="hour-strip-label">
          {String(h).padStart(2, "0")}
        </text>
      ))}
    </svg>
  )
}
