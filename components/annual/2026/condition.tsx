import { Card } from "./card"
import { rated, titles } from "./data"
import { Poster } from "./poster"

const FAN = 5

const TIERS = ["Gem", "Mid", "Slop"] as const

export function Condition() {
  const cells = TIERS.flatMap((premise) =>
    TIERS.map((execution) => {
      const quality = `${premise}-${execution}`
      const members = rated.filter((t) => t.quality === quality)
      return { quality, premise, execution, members }
    })
  )
  const max = Math.max(...cells.map((c) => c.members.length))
  const top = [...cells].sort((a, b) => b.members.length - a.members.length)[0]
  const unrated = titles.length - rated.length

  return (
    <Card id="condition">
      <div className="cond">
        <div className="cond-head">
          <h2 id="condition-title" className="title">
            Mostly {top.quality}
          </h2>
          <p className="cond-note">
            Rows are the premise, columns are the execution.
            {unrated > 0 && ` ${unrated} ${unrated === 1 ? "title isn't" : "titles aren't"} rated yet.`}
          </p>
        </div>

        <div className="cond-grid" role="table" aria-label="Titles by premise and execution">
          <span aria-hidden />
          {TIERS.map((t) => (
            <span key={t} className="typed cond-axis" role="columnheader">
              {t}
            </span>
          ))}
          {TIERS.map((premise) => (
            <div key={premise} role="row" className="cond-row">
              <span className="typed cond-axis" role="rowheader">
                {premise}
              </span>
              {cells
                .filter((c) => c.premise === premise)
                .map((c) => (
                  <div
                    key={c.quality}
                    role="cell"
                    className="cond-cell"
                    data-empty={c.members.length === 0 || undefined}
                    style={{ "--fill": c.members.length / max } as React.CSSProperties}
                    title={c.members.map((m) => m.title).join(" · ")}
                  >
                    <span className="title cond-count">{c.members.length}</span>
                    {c.members.length > 0 && (
                      <span className="cond-fan">
                        {c.members
                          .slice()
                          .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
                          .slice(0, FAN)
                          .map((m) => (
                            <Poster key={m.slug} slug={m.slug} title={m.title} size={96} />
                          ))}
                        {c.members.length > FAN && (
                          <span className="typed cond-more">+{c.members.length - FAN}</span>
                        )}
                      </span>
                    )}
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
