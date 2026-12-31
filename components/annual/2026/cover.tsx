import Image from "next/image"

import { edition, fmt, snapshot, titles } from "./data"

export function Cover() {
  const { watching, writing, code } = snapshot

  return (
    <div className="card-frame" id="cover">
      <article className="card cover" aria-labelledby="cover-title">
        <div className="cover-photo">
          {/* The same sunset as the closing card, cropped to the road sign. */}
          <Image
            src="/images/annual/2026/cover.webp"
            alt="A pedestrian crossing sign in front of a pink and blue sunset sky"
            fill
            preload
            sizes="(min-width: 1100px) 1100px, 134vw"
          />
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
