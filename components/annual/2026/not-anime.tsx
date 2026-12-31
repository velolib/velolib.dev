import Link from "next/link"

import type { AnnualTitle } from "@/lib/annual/types"
import { Card } from "./card"
import { titles } from "./data"
import { Poster } from "./poster"

const others = titles
  .filter((t) => t.medium !== "Anime")
  .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.finish.localeCompare(b.finish))

/** "Live action movie", "Animated movie", "Manga". */
function kindOf({ medium, formats }: AnnualTitle) {
  if (medium === "Manga" || medium === "Light Novel") return medium === "Manga" ? "Manga" : "Light novel"
  return `${medium === "Animation" ? "Animated" : "Live action"} ${formats.includes("Movie") ? "movie" : "series"}`
}

/** The kind is on the next line, so the title doesn't repeat it. Non-breaking hyphens keep "Spider-Man" whole. */
const shownTitle = (title: string) => title.replace(/ \((Light Novel|Live Action)\)$/, "").replaceAll("-", "\u2011")

export function NotAnime() {
  return (
    <Card id="not-anime">
      <div className="others">
        <div>
          <h2 id="not-anime-title" className="title">
            I don&apos;t just watch anime
          </h2>
          <p className="title-sub">
            {others.length} of the {titles.length} titles were something else.
          </p>
        </div>
        <ul className="others-list">
          {others.map((t) => (
            <li key={t.slug}>
              <Poster slug={t.slug} title={t.title} size={170} decorative />
              <div>
                <p className="others-title">
                  <Link href={`/reviews/${t.slug}`}>{shownTitle(t.title)}</Link>
                </p>
                <p className="typed others-kind">{kindOf(t)}</p>
                {t.rating != null && <p className="typed others-rating">{t.rating}/10</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
