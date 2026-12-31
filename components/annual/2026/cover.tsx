import Image from "next/image"

import { edition, fmt, plateOf, snapshot, titles } from "./data"

/** The grid reads left to right: a real-life photo ("photo") or the still for a month. */
const GRID = ["photo", 1, "photo", 3, 6, "photo", 7, "photo", 8, "photo", "photo", 11] as const

const photos = edition.irl.map((item) => item.image)
const TILES = GRID.map((slot, i) =>
  slot === "photo" ? photos[GRID.slice(0, i).filter((s) => s === "photo").length] : plateOf(slot)
).filter(Boolean)

export function Cover() {
  const { watching, writing, code } = snapshot

  return (
    <div className="card-frame" id="cover">
      <article className="card cover" aria-labelledby="cover-title">
        <div className="cover-grid" aria-hidden>
          {TILES.map((src) => (
            <span key={src}>
              <Image src={src} alt="" fill sizes="(min-width: 1100px) 280px, 34vw" />
            </span>
          ))}
        </div>
        <div className="cover-main">
          <h1 id="cover-title" className="title">
            velolib <span>Annual</span>
          </h1>
          <p className="cover-vol">Vol. {edition.year}</p>
          <p className="typed cover-stats">
            {titles.length} titles, {fmt(watching.hours)} hours watched, {fmt(writing.words)} words written and{" "}
            {fmt(code.contributions)} GitHub contributions.
          </p>
        </div>
      </article>
    </div>
  )
}
