import { Card } from "./card"
import { fmt, fmtDay, snapshot } from "./data"
import { HourStrip } from "./hour-strip"

/** The slide has room for 6; the wider web card shows all 10 (see .reading-sites). */
const SITES = 10

export function ReadingRoom() {
  const web = snapshot.browsing
  if (!web) return null
  const days = Object.keys(web.days).length
  const [busiestDay, busiest] = Object.entries(web.days).sort((a, b) => b[1] - a[1])[0]
  const top = web.topSites.slice(0, SITES)
  const max = top[0]?.visits ?? 1
  const stats = [
    { label: "a day", value: fmt(Math.round(web.visits / days)) },
    { label: "searches", value: fmt(web.searches) },
    { label: "YouTube videos", value: fmt(web.videos) },
  ]

  return (
    <Card id="reading-room">
      <div className="reading">
        <div className="reading-head">
          <h2 id="reading-room-title" className="title">
            <span className="num">{fmt(web.visits)}</span> pages opened
          </h2>
          <p className="title-sub">
            From {fmt(web.sites)} sites since {fmtDay(web.since)}. Busiest day was {fmtDay(busiestDay)} ({fmt(busiest)} pages).
          </p>
        </div>

        <dl className="circ-stats reading-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="typed">{s.label}</dt>
              <dd className="title">{s.value}</dd>
            </div>
          ))}
        </dl>

        <ol className="reading-sites">
          {top.map((site, i) => (
            <li key={site.host} className="on-lines">
              <span className="typed reading-rank">{i + 1}</span>
              <span className="reading-host">{site.host}</span>
              <span className="reading-bar" aria-hidden>
                <span style={{ width: `${(site.visits / max) * 100}%` }} />
              </span>
              <span className="typed reading-visits">{fmt(site.visits)}</span>
            </li>
          ))}
        </ol>

        <figure className="reading-hours">
          <figcaption className="typed">By hour</figcaption>
          <HourStrip values={web.clock} ink="var(--stamp-sky)" label="Pages opened by hour of day" unit="pages" />
        </figure>
      </div>
    </Card>
  )
}
