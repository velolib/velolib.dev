import { Card } from "./card"
import { fmt, fmtDay, hoursOf, MONTH_NAMES, snapshot } from "./data"
import { Poster } from "./poster"

const polar = (r: number, hour: number) => {
  const rad = ((hour * 15 - 90) * Math.PI) / 180
  return { x: r * Math.cos(rad), y: r * Math.sin(rad) }
}

const clockHour = (h: number) => `${String(h).padStart(2, "0")}:00–${String((h + 1) % 24).padStart(2, "0")}:00`

/**
 * One spoke per hour, from the ring's baseline outward, length linear in minutes.
 * Spokes are round-capped lines, so the caps are inset to keep the length honest.
 */
function Ring({ values, inner, outer, width, ink, verb }: { values: number[]; inner: number; outer: number; width: number; ink: string; verb: string }) {
  const max = Math.max(...values, 1)
  const peak = values.indexOf(max)
  return (
    <g stroke={ink} strokeWidth={width} strokeLinecap="round">
      {values.map((v, h) => {
        if (v === 0) return null
        const angle = h + 0.5
        const len = Math.max((outer - inner) * (v / max), width)
        const a = polar(inner + width / 2, angle)
        const b = polar(inner + len - width / 2, angle)
        return (
          <line key={h} x1={a.x} y1={a.y} x2={b.x} y2={b.y} opacity={h === peak ? 1 : 0.78}>
            <title>{`${clockHour(h)}: ${fmt(hoursOf(v))} h ${verb}`}</title>
          </line>
        )
      })}
    </g>
  )
}

/** A 24-hour clock: watching on the outer ring and music inside. */
function Clock() {
  const { watching, music } = snapshot
  const OUTER = 84
  const watchInner = music ? 50 : 24
  return (
    <svg viewBox="-104 -104 208 208" className="clock" role="img" aria-label="Minutes watched (and listened) by hour of day">
      {Array.from({ length: 24 }, (_, h) => {
        const major = h % 6 === 0
        const a = polar(OUTER + 4, h)
        const b = polar(OUTER + (major ? 9 : 6.5), h)
        return <line key={h} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={major ? "clock-tick major" : "clock-tick"} />
      })}
      {[0.5, 1].map((f) => (
        <circle key={f} r={watchInner + (OUTER - watchInner) * f} className="clock-grid" />
      ))}
      <circle r={watchInner} className="clock-base" />
      <Ring values={watching.clock} inner={watchInner} outer={OUTER} width={music ? 3.4 : 4.2} ink="var(--stamp-sky)" verb="watched" />
      {music && (
        <>
          <circle r={12} className="clock-base" />
          <Ring values={music.clock} inner={12} outer={46} width={1.8} ink="var(--stamp-sea)" verb="listened" />
        </>
      )}
      {[0, 6, 12, 18].map((h) => {
        const p = polar(OUTER + 15, h)
        return (
          <text key={h} x={p.x} y={p.y} dy="0.35em" textAnchor="middle" className="clock-label">
            {String(h).padStart(2, "0")}
          </text>
        )
      })}
    </svg>
  )
}

export function Hours() {
  const { watching, music } = snapshot
  const peak = watching.clock.indexOf(Math.max(...watching.clock))
  const night = watching.clock.slice(0, 5).reduce((a, b) => a + b, 0)
  const busiest = [...watching.months].sort((a, b) => b.minutes - a.minutes)[0]
  const facts = [
    { label: "Peak hour", value: `${String(peak).padStart(2, "0")}:00` },
    { label: "00:00–05:00", value: `${fmt(hoursOf(night))} h` },
    { label: "Busiest month", value: `${MONTH_NAMES[busiest.month - 1].slice(0, 3)}, ${fmt(hoursOf(busiest.minutes))} h` },
  ]
  const { first, longestBinge, last } = watching
  const moments = [
    first && { label: "First watch", slug: first.slug, title: first.title, note: fmtDay(first.day) },
    longestBinge && {
      label: "Longest binge",
      slug: longestBinge.slug,
      title: longestBinge.title,
      note: `${longestBinge.episodes} eps · ${fmtDay(longestBinge.day)}`,
    },
    last && { label: "Last watch", slug: last.slug, title: last.title, note: fmtDay(last.day) },
  ].filter((m) => !!m)

  return (
    <Card id="hours">
      <div className="hours">
        <div className="hours-text">
          <h2 id="hours-title" className="title">
            I mostly watch at {peak > 12 ? peak - 12 : peak} {peak >= 12 ? "p.m." : "a.m."}
          </h2>
          <dl className="hours-facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="typed">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <ol className="hours-moments">
            {moments.map((m) => (
              <li key={m.label}>
                {m.slug ? (
                  <Poster slug={m.slug} title={m.title} size={200} decorative />
                ) : (
                  <span className="poster" aria-hidden />
                )}
                <p>
                  <span className="typed">{m.label}</span>
                  <b>{m.title}</b>
                  <span className="typed">{m.note}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
        <figure className="hours-clock">
          <Clock />
          <figcaption className="typed clock-legend">
            <span>
              <i style={{ background: "var(--stamp-sky)" }} /> watching{music ? " (outer)" : ""}
            </span>
            {music && (
              <span>
                <i style={{ background: "var(--stamp-sea)" }} /> music (inner), up to {fmtDay(music.through)}
              </span>
            )}
          </figcaption>
        </figure>
      </div>
    </Card>
  )
}
