import Image from "next/image"

import { Card } from "./card"
import { edition, fmt, snapshot } from "./data"

export function SpecialCollections() {
  const stats = new Map(snapshot.projects.map((p) => [p.slug, p]))
  const projects = edition.projects.map((p) => ({ ...p, ...stats.get(p.slug) }))
  const commits = projects.reduce((n, p) => n + (p.commits ?? 0), 0)
  const maxCommits = Math.max(...projects.map((p) => p.commits ?? 0), 1)

  return (
    <Card id="special-collections">
      <div className="sc">
        <div className="sc-head">
          <h2 id="special-collections-title" className="title">
            <span className="num">{projects.length}</span> projects
          </h2>
          <p className="title-sub">{fmt(commits)} commits in total.</p>
        </div>

        <ol className="sc-list">
          {projects.map((p, i) => (
            <li key={p.slug} className="sc-item">
              <div className="sc-plate">
                {p.image ? (
                  <Image src={p.image} alt="" width={96} height={96} sizes="64px" />
                ) : (
                  <span className="title" aria-hidden data-n={i % 3}>
                    {p.name[0]}
                  </span>
                )}
              </div>
              <div className="sc-body">
                <p className="sc-name">
                  <a href={p.href} className="title" target="_blank" rel="noreferrer">
                    {p.name}
                  </a>{" "}
                  <span className="typed sc-kind">{p.kind}</span>
                </p>
                <p className="sc-pitch">{p.pitch}</p>
              </div>
              <div className="typed sc-stats">
                <span>{fmt(p.commits ?? 0)} commits</span>
                <span className="sc-bar" aria-hidden style={{ width: `${((p.commits ?? 0) / maxCommits) * 100}%` }} />
                {p.downloads != null && <span>{fmt(p.downloads)} downloads</span>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  )
}
