import { existsSync } from "node:fs"
import path from "node:path"
import Image from "next/image"
import Link from "next/link"

import type { AnnualPlate } from "@/lib/annual/types"
import { Card } from "./card"
import { edition, MONTH_NAMES, plateOf, titleBySlug } from "./data"

/** "S01E12" → "Ep. 12", "S02E03" → "S2 · Ep. 3". */
function episodeLabel(episode: string) {
  const [, season, number] = /^S(\d+)E(\d+)$/i.exec(episode) ?? []
  if (!season) return null
  return Number(season) > 1 ? `S${Number(season)} · Ep. ${Number(number)}` : `Ep. ${Number(number)}`
}

function source(plate: AnnualPlate) {
  if (plate.credit) return plate.credit
  if (!plate.at) return null
  const episode = plate.episode && plate.episode !== "Movie" ? episodeLabel(plate.episode) : null
  return episode ? `${episode}, ${plate.at}` : plate.at
}

function Mount({ month }: { month: number }) {
  const plate = edition.plates.find((p) => p.month === month)
  const src = plateOf(month)
  const present = plate && existsSync(path.join(process.cwd(), "public", src))
  const title = plate && (plate.title ?? (plate.slug && titleBySlug.get(plate.slug)?.title) ?? plate.slug)

  const photo = present ? (
    <Image src={src} alt={`A still from ${title}`} fill sizes="(min-width: 1100px) 360px, 45vw" />
  ) : (
    <span className="typed plate-missing">No frame yet</span>
  )

  return (
    <figure className="plate" data-missing={!present || undefined}>
      {plate?.slug && present ? (
        <Link href={`/reviews/${plate.slug}`} className="plate-photo">
          {photo}
        </Link>
      ) : (
        <div className="plate-photo">{photo}</div>
      )}
      <figcaption>
        <span className="typed plate-month">{MONTH_NAMES[month - 1].slice(0, 3)}</span>
        {title && <span className="plate-title">{title}</span>}
        {plate && (source(plate) || plate.caption) && (
          <span className="plate-line">
            {source(plate) && <span className="typed plate-source">{source(plate)}</span>}
            {plate.caption && (
              // Non-breaking hyphens keep words like "Life-changing" whole when the caption wraps.
              <span className="plate-caption">{plate.caption.replaceAll("-", "\u2011")}</span>
            )}
          </span>
        )}
      </figcaption>
    </figure>
  )
}

function PlatesCard({ id, months, title }: { id: string; months: number[]; title: string }) {
  return (
    <Card id={id}>
      <div className="plates">
        <h2 id={`${id}-title`} className="title">
          {title}
        </h2>
        <div className="plates-grid">
          {months.map((m) => (
            <Mount key={m} month={m} />
          ))}
        </div>
      </div>
    </Card>
  )
}

export const PlatesFirst = () => <PlatesCard id="plates-1" months={[1, 2, 3, 4, 5, 6]} title="January to June" />
export const PlatesSecond = () => (
  <PlatesCard id="plates-2" months={[7, 8, 9, 10, 11, 12]} title="July to December" />
)
