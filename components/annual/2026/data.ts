import raw from "@/content/annual/2026.snapshot.json"
import { edition } from "@/content/annual/2026"
import type { AnnualSnapshot } from "@/lib/annual/types"

export const snapshot = raw as AnnualSnapshot
export { edition }

export const fmt = (n: number) => n.toLocaleString("en-US")

const tally = (values: string[]) =>
  Object.entries(
    values.reduce<Record<string, number>>((acc, v) => ((acc[v] = (acc[v] ?? 0) + 1), acc), {})
  ).sort((a, b) => b[1] - a[1])

export const titles = snapshot.watching.titles
export const mediums = tally(titles.map((t) => t.medium))
/** Mediums I read instead of watched, as they appear in a sentence. */
const READING: Record<string, string> = { Manga: "manga", "Light Novel": "light novel series" }
/** "83 seasons and movies, 1 manga and 1 light novel series". */
export const titleSummary = new Intl.ListFormat("en-GB").format([
  `${titles.filter((t) => !(t.medium in READING)).reduce((n, t) => n + t.pieces, 0)} seasons and movies`,
  ...mediums.filter(([medium]) => medium in READING).map(([medium, n]) => `${n} ${READING[medium]}`),
])
const { ongoing, dropped } = snapshot.watching
/** One status per series, for the series as a whole: a show can be "Watching" after its movie is finished. */
export const statuses = tally([
  ...new Map<string, string>([
    ...ongoing.map((t) => [t.slug, "Watching"] as const),
    ...dropped.map((t) => [t.slug, "Dropped"] as const),
    ...titles.map((t) => [t.slug, t.status] as const),
  ]).values(),
])

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

/** "2026-01-05" → "5 Jan". */
export const fmtDay = (day: string) =>
  `${Number(day.slice(8, 10))} ${MONTH_NAMES[Number(day.slice(5, 7)) - 1].slice(0, 3)}`

export const hoursOf = (minutes: number) => Math.round(minutes / 60)

/** The nine tiers' names, from "How I review media". The first half is the premise, the second the execution. */
export const QUALITY_NAMES: Record<string, string> = {
  "Gem-Gem": "Masterpiece",
  "Gem-Mid": "Beautifully Flawed",
  "Gem-Slop": "Disastrously Beautiful",
  "Mid-Gem": "Perfect Formula",
  "Mid-Mid": "The Standard",
  "Mid-Slop": "The Basics",
  "Slop-Gem": "Somehow Good",
  "Slop-Mid": "Junk Food",
  "Slop-Slop": "Bottom of the Barrel",
}

export const rated = titles.filter((t) => t.quality != null)
export const titleBySlug = new Map(titles.map((t) => [t.slug, t]))
/** Display names, including titles that weren't finished. */
export const nameBySlug = new Map([...ongoing, ...dropped, ...titles].map((t) => [t.slug, t.title]))

/** Every review keeps its poster at this path. */
export const posterOf = (slug: string) => `/images/reviews/${slug}/poster.webp`

/** The still for a month's highlight. */
export const plateOf = (month: number) =>
  `/images/annual/${edition.year}/plates/${String(month).padStart(2, "0")}.webp`

/** The frame for a favourite opening or ending, numbered within its kind. */
export const themeImageOf = (kind: "OP" | "ED", n: number) =>
  `/images/annual/${edition.year}/themes/${kind.toLowerCase()}-${n}.webp`

/** The poster for something on next year's watchlist. */
export const nextPosterOf = (anilist: number) => `/images/annual/${edition.year}/next/${anilist}.webp`

/** A small optimized copy of a public image, for CSS backgrounds. Widths must be in Next's imageSizes. */
export const thumbOf = (src: string, width: 64 | 96 | 128 | 256 = 96) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`
