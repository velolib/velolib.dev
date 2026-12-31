import { Card } from "./card"
import { edition, fmt, hoursOf, snapshot } from "./data"
import { calendar, Heatmap, longestStreak, MONTHS } from "./heatmap"
import { Poster } from "./poster"

export function DateDue() {
  const { watching, code } = snapshot
  const all = calendar(edition.year).map((d) => d.day)
  const watched = new Set(Object.keys(watching.days).filter((d) => watching.days[d] > 0))
  const coded = new Set(Object.keys(code.days))
  const both = [...watched].filter((d) => coded.has(d)).length
  const neither = all.filter((d) => !watched.has(d) && !coded.has(d)).length
  const monthly = MONTHS.map((_, i) => {
    const prefix = `${edition.year}-${String(i + 1).padStart(2, "0")}`
    return {
      top: watching.months[i]?.top ?? null,
      hours: hoursOf(watching.months[i]?.minutes ?? 0),
      commits: Object.entries(code.days)
        .filter(([d]) => d.startsWith(prefix))
        .reduce((n, [, c]) => n + c, 0),
    }
  })
  const maxHours = Math.max(...monthly.map((m) => m.hours), 1)
  const maxCommits = Math.max(...monthly.map((m) => m.commits), 1)

  return (
    <Card id="date-due">
      <div className="due">
        <div className="due-head">
          <h2 id="date-due-title" className="title">
            Watched on <span className="num">{watched.size}</span> days
          </h2>
          <p className="title-sub">Coded on {coded.size} days.</p>
        </div>

        <figure className="due-map">
          <figcaption className="typed due-caption">
            <span>Watching</span>
            <span>
              {fmt(watching.hours)} h · longest streak {longestStreak(all, watched)} days
            </span>
          </figcaption>
          <Heatmap
            label={`Minutes watched per day in ${edition.year}`}
            values={watching.days}
            steps={[1, 30, 90, 180]}
            ink="var(--stamp-sky)"
          />
        </figure>

        <figure className="due-map">
          <figcaption className="typed due-caption">
            <span>Coding</span>
            <span>
              {fmt(code.contributions)} contributions · longest streak {longestStreak(all, coded)} days
            </span>
          </figcaption>
          <Heatmap
            label={`GitHub contributions per day in ${edition.year}`}
            values={code.days}
            steps={[1, 3, 6, 10]}
            ink="var(--stamp-sea)"
          />
        </figure>

        <figure className="due-months" aria-label="Hours watched and contributions, by month">
          <figcaption className="typed due-caption">
            <span>By month</span>
            <span>hours · contributions · most watched</span>
          </figcaption>
          <div className="due-months-bars">
            {monthly.map((m, i) => (
              <div key={i} className="due-month">
                <div className="due-month-bars">
                  <i
                    style={{ height: `${(m.hours / maxHours) * 100}%`, background: "var(--stamp-sky)" }}
                    title={`${m.hours} h`}
                  />
                  <i
                    style={{ height: `${(m.commits / maxCommits) * 100}%`, background: "var(--stamp-sea)" }}
                    title={`${m.commits} contributions`}
                  />
                </div>
                {m.top ? (
                  <Poster slug={m.top.slug} title={`${MONTHS[i]}: ${m.top.title}`} size={96} />
                ) : (
                  <span className="poster" aria-hidden />
                )}
                <span className="typed">{MONTHS[i][0]}</span>
              </div>
            ))}
          </div>
        </figure>

        <p className="typed due-foot">
          Both: <b>{both}</b> days · Neither: <b>{neither}</b> days · Less{" "}
          <span className="due-scale" aria-hidden>
            {[0, 1, 2, 3, 4].map((l) => (
              <i key={l} style={{ opacity: l === 0 ? 1 : 0.25 + l * 0.1875, background: l === 0 ? "var(--paper-shade)" : "var(--ink-soft)" }} />
            ))}
          </span>{" "}
          more
        </p>
      </div>
    </Card>
  )
}
