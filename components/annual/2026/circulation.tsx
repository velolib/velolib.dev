import { Card } from "./card"
import { fmt, MONTH_NAMES, mediums, snapshot, statuses, thumbOf, titles, titleSummary } from "./data"

/** Call-number label colors per medium. Anime and live action wear the site's sky and sea. */
const CLOTH: Record<string, string> = {
  Anime: "var(--stamp-sky)",
  "Live Action": "var(--stamp-sea)",
  Animation: "oklch(0.7 0.14 65)",
  Manga: "var(--stamp-red)",
  "Light Novel": "oklch(0.5 0.14 300)",
}

export function Circulation() {
  const { watching } = snapshot
  const byMonth = MONTH_NAMES.map((_, i) =>
    titles.filter((t) => Number(t.finish.slice(5, 7)) === i + 1)
  )
  const stats = [
    { value: fmt(watching.hours), label: "hours" },
    { value: fmt(watching.episodes), label: "episodes" },
    { value: fmt(watching.movies), label: "movies" },
    { value: fmt(watching.rewatches.length), label: "rewatches" },
  ]

  return (
    <Card id="circulation">
      <div className="circ">
        <div className="circ-head">
          <h2 id="circulation-title" className="title">
            <span className="num">{titles.length}</span> titles
          </h2>
          <p className="title-sub">{titleSummary}.</p>
        </div>

        <dl className="circ-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="typed">{s.label}</dt>
              <dd className="title">{s.value}</dd>
            </div>
          ))}
        </dl>

        <figure className="shelf">
          <div
            className="shelf-rows"
            role="img"
            aria-label={`Two shelves of ${titles.length} spines, one per title, grouped by the month it finished. ${mediums.map(([m, n]) => `${n} ${m}`).join(", ")}.`}
          >
            {[0, 6].map((from) => (
              <div key={from} className="shelf-row">
                {byMonth.slice(from, from + 6).map((month, k) => {
                  const i = from + k
                  return (
                    <div key={i} className="shelf-month" style={{ flexGrow: Math.max(month.length, 1) }}>
                      <div className="shelf-books">
                        {month.map((t) => (
                          <span
                            key={t.slug}
                            className="spine"
                            title={`${t.title} · ${MONTH_NAMES[i]}`}
                            style={
                              {
                                height: `${t.rating == null ? 74 : 56 + t.rating * 4.4}%`,
                                backgroundImage: `url(${thumbOf(t.poster, 256)})`,
                                "--cloth": CLOTH[t.medium] ?? "var(--ink-soft)",
                              } as React.CSSProperties
                            }
                          />
                        ))}
                      </div>
                      <span className="typed shelf-label" aria-hidden>
                        {MONTH_NAMES[i].slice(0, 3)}
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          <figcaption className="shelf-legend typed">
            {mediums.map(([medium, n]) => (
              <span key={medium}>
                <i style={{ background: CLOTH[medium] ?? "var(--ink-soft)" }} /> {medium} {n}
              </span>
            ))}
            <span className="shelf-note">taller = higher rating</span>
          </figcaption>
        </figure>

        <p className="typed circ-status">
          {statuses.map(([status, n], i) => (
            <span key={status}>
              {i > 0 && " · "}
              {status} <b>{n}</b>
            </span>
          ))}
        </p>
      </div>
    </Card>
  )
}
