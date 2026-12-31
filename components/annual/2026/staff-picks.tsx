import Image from "next/image"
import Link from "next/link"

import type { Tier } from "@/lib/annual/types"
import { Card } from "./card"
import {
  edition,
  nameBySlug,
  QUALITY_NAMES,
  rated,
  titleBySlug,
} from "./data"

const AWARDS: { tier: Tier; ink: "sky" | "sea" | "red" }[] = [
  { tier: "Gem", ink: "sky" },
  { tier: "Mid", ink: "sea" },
  { tier: "Slop", ink: "red" },
]

export function StaffPicks() {
  return (
    <Card id="staff-picks">
      <div className="picks">
        <h2 id="staff-picks-title" className="title">
          Gem, Mid & Slop of the Year
        </h2>

        <ol className="picks-list">
          {AWARDS.map(({ tier, ink }) => {
            const pick = edition.picks[tier]
            const title = pick && titleBySlug.get(pick.slug)
            const award = (
              <span className="pick-award" data-ink={ink}>
                {tier} of the Year
              </span>
            )

            if (!pick || !title) {
              const candidates = rated.filter((t) =>
                t.quality?.startsWith(`${tier}-`)
              ).length
              return (
                <li key={tier} className="pick" data-pending>
                  <div className="pick-poster pick-poster-empty" aria-hidden />
                  <div className="pick-text">
                    {award}
                    <p className="title pick-name">Not picked yet</p>
                    <p className="typed pick-meta">
                      {candidates} {tier}-tier titles to pick from
                    </p>
                  </div>
                </li>
              )
            }

            return (
              <li key={tier} className="pick">
                <Link
                  href={`/reviews/${title.slug}`}
                  className="pick-poster taped"
                >
                  <Image
                    src={title.poster}
                    alt={`${title.title} poster`}
                    width={340}
                    height={500}
                    sizes="320px"
                  />
                </Link>
                <div className="pick-text">
                  <div className="pick-tag">
                    {award}
                    <p className="typed pick-meta">
                      {title.quality
                        ? `${title.quality} · ${QUALITY_NAMES[title.quality]} · ${title.rating}/10`
                        : "Not rated yet"}
                    </p>
                  </div>
                  <p className="title pick-name">
                    <Link href={`/reviews/${title.slug}`}>{title.title}</Link>
                  </p>
                  <p
                    className="pick-blurb"
                    data-full={pick.igBlurb ? "" : undefined}
                  >
                    {pick.blurb}
                  </p>
                  {pick.igBlurb && (
                    <p className="pick-blurb pick-blurb-ig">{pick.igBlurb}</p>
                  )}
                  {pick.runnersUp.length > 0 && (
                    <p className="typed pick-runners">
                      <b>{pick.runnersUp.length > 1 ? "Runners-up" : "Runner-up"}</b>{" "}
                      {pick.runnersUp.map((slug, i) => (
                        <span key={slug} className="pick-runner">
                          {i > 0 && <span className="pick-runner-comma">, </span>}
                          <Link href={`/reviews/${slug}`}>
                            {nameBySlug.get(slug) ?? slug}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </Card>
  )
}
