/**
 * Grabs each month's plate (a still), and a frame from each favourite opening
 * and ending, straight from the Jellyfin file:
 *   bun scripts/annual/plates.ts 2026 [plates|themes]
 *
 * Plates with `episode` and `at` are grabbed with ffmpeg. The rest (stills
 * from elsewhere) are placed by hand at the same path.
 */
import { Database } from "bun:sqlite"
import { execFileSync, spawnSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync } from "node:fs"
import path from "node:path"

import type { AnnualEdition } from "@/lib/annual/types"
import { loadReviews, reviewMatcher } from "./content"
import { tempDir } from "./temp"

const JELLYFIN_DB = "C:/ProgramData/Jellyfin/Server/data/jellyfin.db"
const FFMPEG = process.env.FFMPEG ?? "ffmpeg"
const WIDTH = 1920

const year = Number(process.argv[2])
if (!year) throw new Error("Usage: bun scripts/annual/plates.ts <year> [plates|themes]")
/** Grab only one of the two sets. */
const only = process.argv[3]
const { edition } = (await import(`../../content/annual/${year}.ts`)) as { edition: AnnualEdition }

const copy = path.join(tempDir(), "jellyfin.db")
copyFileSync(JELLYFIN_DB, copy)
const db = new Database(copy, { readonly: true })
const rows = db
  .query(
    `select Type, Name, SeriesName, ParentIndexNumber, IndexNumber, Path from BaseItems
     where (Type like '%Episode' or Type like '%Movie') and Path is not null`
  )
  .all() as {
  Type: string
  Name: string
  SeriesName: string | null
  ParentIndexNumber: number | null
  IndexNumber: number | null
  Path: string
}[]
db.close()

const match = reviewMatcher(await loadReviews(), edition.jellyfinAliases)
const slugOf = new Map<string, string | undefined>()
const slugFor = (name: string) => {
  if (!slugOf.has(name)) slugOf.set(name, match([name]))
  return slugOf.get(name)
}

function fileFor(slug: string, episode: string) {
  if (episode === "Movie") {
    return rows.find((r) => r.Type.endsWith("Movie") && slugFor(r.Name) === slug)?.Path
  }
  const [, season, number] = /^S(\d+)E(\d+)$/i.exec(episode) ?? []
  if (!season) throw new Error(`Bad episode "${episode}", expected S01E12 or Movie`)
  return rows.find(
    (r) =>
      r.Type.endsWith("Episode") &&
      r.SeriesName &&
      slugFor(r.SeriesName) === slug &&
      r.ParentIndexNumber === Number(season) &&
      r.IndexNumber === Number(number)
  )?.Path
}

/** The crop that trims letterbox bars around `at`, or null when there are none. */
function letterboxCrop(file: string, at: string) {
  // cropdetect reports on stderr, so run it through spawnSync to read both streams.
  const { stderr } = spawnSync(
    FFMPEG,
    ["-hide_banner", "-ss", at, "-i", file, "-t", "1", "-vf", "cropdetect=limit=0.1:round=2:reset=0", "-f", "null", "-"],
    { encoding: "utf8" }
  )
  const crops = [...stderr.matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)]
  const last = crops.at(-1)
  if (!last) return null
  const [, w, h, x, y] = last.map(Number)
  // Only trim real bars, not a dark edge of the picture.
  return y >= 8 || x >= 8 ? `crop=${w}:${h}:${x}:${y},` : null
}

function grab(slug: string, episode: string, at: string, out: string) {
  const file = fileFor(slug, episode)
  if (!file) throw new Error(`${out}: no Jellyfin file for ${slug} ${episode}`)
  execFileSync(FFMPEG, [
    "-v", "error", "-y",
    "-ss", at, "-i", file,
    "-frames:v", "1",
    "-vf", `${letterboxCrop(file, at) ?? ""}scale=${WIDTH}:-2`,
    "-c:v", "libwebp", "-quality", "84",
    out,
  ])
}

const imagesDir = path.join("public/images/annual", String(year))
const outDir = path.join(imagesDir, "plates")
const themesDir = path.join(imagesDir, "themes")
mkdirSync(outDir, { recursive: true })
mkdirSync(themesDir, { recursive: true })

for (const plate of only === "themes" ? [] : edition.plates) {
  const out = path.join(outDir, `${String(plate.month).padStart(2, "0")}.webp`)
  if (!plate.episode || !plate.at) {
    console.log(`${plate.month}: ${existsSync(out) ? "placed by hand" : `MISSING ${out}`}`)
    continue
  }
  if (!plate.slug) throw new Error(`Plate ${plate.month} needs a slug to find its file`)
  grab(plate.slug, plate.episode, plate.at, out)
  console.log(`${plate.month}: ${plate.slug} ${plate.episode} @ ${plate.at}`)
}

for (const kind of only === "plates" ? [] : (["OP", "ED"] as const)) {
  for (const [i, theme] of edition.themes.filter((t) => t.kind === kind).entries()) {
    const name = `${kind.toLowerCase()}-${i + 1}`
    grab(theme.slug, theme.episode, theme.at, path.join(themesDir, `${name}.webp`))
    console.log(`${name}: ${theme.slug} ${theme.episode} @ ${theme.at}`)
  }
}
