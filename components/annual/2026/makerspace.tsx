import { Card } from "./card"
import { edition, fmt, fmtDay, MONTH_NAMES, snapshot } from "./data"
import { Heatmap } from "./heatmap"
import { HourStrip } from "./hour-strip"

const hm = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return h > 0 ? `${h} h ${m} min` : `${m} min`
}

export function Makerspace() {
  const mc = snapshot.minecraft
  if (!mc) return null
  const days = Object.keys(mc.days).length
  // Instances under an hour are test launches, not play.
  const instances = mc.instances.filter((i) => i.minutes >= 60)
  const max = instances[0]?.minutes ?? 1
  const months = Array.from({ length: 12 }, (_, i) =>
    Object.entries(mc.days)
      .filter(([d]) => Number(d.slice(5, 7)) === i + 1)
      .reduce((n, [, m]) => n + m, 0)
  )
  const busiest = months.indexOf(Math.max(...months))
  const peak = mc.clock.indexOf(Math.max(...mc.clock))
  const stats = [
    { label: "per session", value: hm(mc.minutes / Math.max(mc.sessions, 1)) },
    { label: "busiest month", value: `${MONTH_NAMES[busiest].slice(0, 3)}, ${fmt(Math.round(months[busiest] / 60))} h` },
    { label: "peak hour", value: `${String(peak).padStart(2, "0")}:00` },
  ]

  return (
    <Card id="makerspace">
      <div className="maker">
        <div className="maker-head">
          <h2 id="makerspace-title" className="title">
            <span className="num">{fmt(Math.round(mc.minutes / 60))}</span> hours of Minecraft
          </h2>
          <p className="title-sub">
            {mc.sessions} sessions over {days} days.
            {mc.longest &&
              ` The longest was ${hm(mc.longest.minutes)} of ${mc.longest.instance} on ${fmtDay(mc.longest.day)}.`}
          </p>
        </div>

        <dl className="circ-stats reading-stats maker-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="typed">{s.label}</dt>
              <dd className="title">{s.value}</dd>
            </div>
          ))}
        </dl>

        <figure className="due-map maker-map">
          <figcaption className="typed due-caption">
            <span>Playing</span>
            <span>minutes per day</span>
          </figcaption>
          <Heatmap
            label={`Minutes of Minecraft per day in ${edition.year}`}
            values={mc.days}
            steps={[1, 60, 180, 360]}
            ink="var(--stamp-grass)"
          />
        </figure>

        <ol className="maker-instances">
          {instances.map((i) => (
            <li key={i.name} className="on-lines">
              <span className="maker-name">
                {i.name}
                {i.version && <span className="typed maker-version"> {i.version}</span>}
              </span>
              <span className="reading-bar" aria-hidden>
                <span style={{ width: `${(i.minutes / max) * 100}%`, background: "var(--stamp-grass)" }} />
              </span>
              <span className="typed maker-hours">
                {fmt(Math.round(i.minutes / 60))} h · {i.sessions} sessions
              </span>
            </li>
          ))}
        </ol>

        <figure className="reading-hours">
          <figcaption className="typed">By hour</figcaption>
          <HourStrip values={mc.clock} ink="var(--stamp-grass)" label="Minutes of Minecraft by hour of day" unit="min" />
        </figure>
      </div>
    </Card>
  )
}
