import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { parse } from "yaml"

import type { AnnualSnapshot, AnnualTitle } from "@/lib/annual/types"
import { inYear } from "./time"

type Frontmatter = Record<string, unknown>
type Entry = { slug: string; data: Frontmatter; body: string }

type RawPart = {
  kind: string
  number?: number
  name?: string
  startDate?: string
  finishDate?: string
  status?: string
}

async function loadCollection(dir: string): Promise<Entry[]> {
  const root = path.join(process.cwd(), "content", dir)
  const files = (await readdir(root)).filter((f) => f.endsWith(".mdx"))
  return Promise.all(
    files.map(async (file) => {
      const source = await readFile(path.join(root, file), "utf8")
      const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source)
      if (!match) throw new Error(`${dir}/${file}: missing frontmatter`)
      return {
        slug: file.replace(/\.mdx$/, ""),
        // yaml's core schema keeps dates as strings, which is what we want.
        data: parse(match[1]) as Frontmatter,
        body: match[2],
      }
    })
  )
}

export const loadReviews = () => loadCollection("reviews")
export const loadPosts = () => loadCollection("posts")
export type Review = Entry

/** Normalizes a title so Jellyfin and review spellings compare equal. */
export function normalize(title: string) {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

/** Finds the review slug for the first name that matches, trying each name in order. */
export type ReviewMatcher = (names: string[]) => string | undefined

export function reviewMatcher(reviews: Review[], aliases: Record<string, string>): ReviewMatcher {
  const compact = (s: string) => s.replace(/ /g, "")
  const firstWord = (s: string) => s.split(" ")[0]
  const aliasKeys = new Map(Object.entries(aliases).map(([k, v]) => [normalize(k), v]))
  const entries = reviews.map(({ slug, data }) => {
    const keys = [String(data.title), ...((data.aka as string[] | null) ?? [])].map(normalize)
    const parts = ((data.parts as RawPart[] | null) ?? [])
      .map((p) => normalize(p.name ?? ""))
      .filter((p) => p.length >= 5)
    return { slug, keys, parts, first: firstWord(keys[0]) }
  })
  // Longest titles first, so "Title - Movie" prefers the most specific review.
  const byLength = entries
    .flatMap((e) => e.keys.map((key) => ({ slug: e.slug, key })))
    .sort((a, b) => b.key.length - a.key.length)

  const matchOne = (name: string) => {
    const key = normalize(name)
    return (
      aliasKeys.get(key) ??
      byLength.find((e) => e.key === key || compact(e.key) === compact(key))?.slug ??
      byLength.find((e) => key.startsWith(`${e.key} `))?.slug ??
      // "Rascal Does Not Dream of a Dreaming Girl" → Rascal's "Dreaming Girl" part.
      entries.find((e) => e.first === firstWord(key) && e.parts.some((p) => key.includes(p)))?.slug
    )
  }
  return (names) => names.map(matchOne).find(Boolean)
}

/** Prose words only: no imports, JSX, link targets or markdown syntax. */
export function countWords(body: string) {
  const prose = body
    .replace(/^(import|export) .*$/gm, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*_>`~|\\-]/g, " ")
  return (prose.match(/[\p{L}\p{N}][\p{L}\p{N}'’.]*/gu) ?? []).length
}

const str = (v: unknown) => (v == null || v === "" ? undefined : String(v))

const UNFINISHED = ["Watching", "Dropped"] as const

/** A review's seasons and movies, or the review itself when it has none. */
function piecesOf({ data }: Review) {
  const parts = (data.parts as RawPart[] | null) ?? []
  return (parts.length > 0 ? parts : [data as Partial<RawPart>])
    .map((p) => ({
      start: str(p.startDate) ?? str(p.finishDate),
      finish: str(p.finishDate) ?? str(p.startDate),
      // Without a real finish, the finish date is only the last day it was played.
      unfinished: UNFINISHED.find((status) => status === p.status),
      name: parts.length > 0 ? (str(p.name) ?? [p.kind, p.number].filter(Boolean).join(" ")) : undefined,
    }))
    .filter((p): p is typeof p & { start: string; finish: string } => !!p.finish)
}

/** Seasons and movies played this year that are still open or were dropped. They only count in a year they're finished. */
export function unfinishedForYear(
  reviews: Review[],
  year: number,
  status: (typeof UNFINISHED)[number]
): AnnualSnapshot["watching"]["ongoing"] {
  return reviews.flatMap((review) =>
    piecesOf(review)
      .filter((p) => p.unfinished === status && inYear(p.finish, year))
      .map((p) => ({ slug: review.slug, title: String(review.data.title), part: p.name, lastWatched: p.finish }))
  )
}

/** A title counts if any of its parts finished this year. */
export function titlesForYear(reviews: Review[], year: number): AnnualTitle[] {
  const titles: AnnualTitle[] = []

  for (const review of reviews) {
    const { slug, data } = review
    const spans = piecesOf(review).filter((p) => !p.unfinished && inYear(p.finish, year))

    if (spans.length === 0) continue

    titles.push({
      slug,
      title: String(data.title),
      poster: String(data.poster),
      medium: data.medium as AnnualTitle["medium"],
      formats: data.formats as AnnualTitle["formats"],
      genres: data.genres as AnnualTitle["genres"],
      quality: (data.quality ?? null) as AnnualTitle["quality"],
      enjoyment: (data.enjoyment ?? null) as AnnualTitle["enjoyment"],
      impact: (data.impact ?? null) as AnnualTitle["impact"],
      rating: data.overallRating == null ? null : Number(data.overallRating),
      status: data.status as AnnualTitle["status"],
      pieces: spans.length,
      start: spans.map((s) => s.start).sort()[0],
      finish: spans.map((s) => s.finish).sort().at(-1)!,
    })
  }

  return titles.sort((a, b) => a.finish.localeCompare(b.finish))
}

/** Finished rewatches, from `<Rewatched start finish part />` in review bodies. */
export function rewatchesForYear(reviews: Review[], year: number) {
  const rewatches: AnnualSnapshot["watching"]["rewatches"] = []
  for (const { slug, data, body } of reviews) {
    for (const [, attrs] of body.matchAll(/<Rewatched\b([^>]*)\/>/g)) {
      // Keystatic saves attributes as name={"value"}; hand-written ones are name="value".
      const attr = (name: string) => new RegExp(`${name}=\\{?"([^"]*)"`).exec(attrs)?.[1]
      const finish = attr("finish") ?? attr("start")
      if (!finish || !inYear(finish, year)) continue
      rewatches.push({ slug, title: String(data.title), part: attr("part"), finish })
    }
  }
  return rewatches.sort((a, b) => a.finish.localeCompare(b.finish))
}

export async function writingForYear(
  reviews: Review[],
  titles: AnnualTitle[],
  year: number
): Promise<AnnualSnapshot["writing"]> {
  const counted = new Set(titles.map((t) => t.slug))
  const reviewWords = reviews
    .filter((r) => counted.has(r.slug))
    .map((r) => ({ slug: r.slug, title: String(r.data.title), words: countWords(r.body) }))
    .sort((a, b) => b.words - a.words)

  const posts = (await loadPosts())
    .map((p) => ({
      slug: p.slug,
      title: String(p.data.title),
      pubDate: String(p.data.pubDate).slice(0, 10),
      words: countWords(p.body),
    }))
    .filter((p) => inYear(p.pubDate, year))
    .sort((a, b) => a.pubDate.localeCompare(b.pubDate))

  const sum = (xs: { words: number }[]) => xs.reduce((n, x) => n + x.words, 0)
  return {
    words: sum(reviewWords) + sum(posts),
    reviewWords: sum(reviewWords),
    postWords: sum(posts),
    reviews: reviewWords.length,
    posts,
    longestReview: reviewWords[0] ?? null,
    topReviews: reviewWords.slice(0, 5),
  }
}
