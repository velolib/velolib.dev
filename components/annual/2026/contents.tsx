import { Card } from "./card"
import { TOC, pageOf } from "./toc"

const UNLISTED = new Set(["cover", "contents", "goodbye"])

// Contents can't import sections.tsx (that would be circular), so the page
// passes in the ids that are built.
export function ContentsCard({ built }: { built: Set<string> }) {
  const entries = TOC.filter((s) => !UNLISTED.has(s.id) && !s.continued)

  return (
    <Card id="contents">
      <div className="contents">
        <h2 id="contents-title" className="title">
          Contents
        </h2>
        <ol className="contents-list">
          {entries.map((entry) => {
            const isBuilt = built.has(entry.id)
            const name = <span className="contents-name">{entry.name}</span>
            return (
              <li key={entry.id} className="on-lines" data-built={isBuilt || undefined}>
                <span className="typed contents-num">{entry.number}</span>
                {isBuilt ? (
                  <a href={`#${entry.id}`} className="contents-link">
                    {name}
                  </a>
                ) : (
                  <span className="contents-link">{name}</span>
                )}
                <span className="contents-leader" aria-hidden />
                <span className="typed contents-page">{pageOf(entry.id)}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </Card>
  )
}
