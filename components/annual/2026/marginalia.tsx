import Link from "next/link"

import { Card } from "./card"
import { fmt, fmtDay, snapshot } from "./data"
import { Poster } from "./poster"

export function Marginalia() {
  const { writing } = snapshot
  const reviewShare = writing.reviewWords / writing.words

  return (
    <Card id="marginalia">
      <div className="marg">
        <div className="marg-main">
          <h2 id="marginalia-title" className="title">
            <span className="num">{fmt(writing.words)}</span> words written
          </h2>
          <p className="title-sub">About {fmt(Math.round(writing.reviewWords / writing.reviews))} words per review.</p>

          <div className="marg-split" aria-hidden>
            <span style={{ flexGrow: writing.reviewWords }} />
            <span style={{ flexGrow: writing.postWords }} />
          </div>
          <p className="typed marg-split-legend">
            <span>
              <i className="marg-key-reviews" /> {fmt(writing.reviewWords)} in {writing.reviews} reviews (
              {Math.round(reviewShare * 100)}%)
            </span>
            <span>
              <i className="marg-key-posts" /> {fmt(writing.postWords)} in {writing.posts.length} posts
            </span>
          </p>

          <ul className="marg-posts">
            {writing.posts.map((p) => (
              <li key={p.slug} className="on-lines">
                <span className="typed marg-date">{fmtDay(p.pubDate)}</span>
                <Link href={`/blog/${p.slug}`} className="marg-post">
                  {p.title}
                </Link>
                <span className="typed marg-words">{fmt(p.words)} words</span>
              </li>
            ))}
          </ul>

        </div>

        {writing.topReviews.length > 0 && (
          <figure className="marg-top">
            <figcaption className="typed">Longest reviews</figcaption>
            <ol>
              {writing.topReviews.map((r) => (
                <li key={r.slug}>
                  <Poster slug={r.slug} title={r.title} size={200} />
                  <span className="typed">{fmt(r.words)} words</span>
                </li>
              ))}
            </ol>
          </figure>
        )}
      </div>
    </Card>
  )
}
