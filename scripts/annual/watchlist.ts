/**
 * Downloads the posters for next year's watchlist from AniList:
 *   bun scripts/annual/watchlist.ts 2026
 */
import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import path from "node:path"

import type { AnnualEdition } from "@/lib/annual/types"
import { tempDir } from "./temp"

const FFMPEG = process.env.FFMPEG ?? "ffmpeg"

const year = Number(process.argv[2])
if (!year) throw new Error("Usage: bun scripts/annual/watchlist.ts <year>")
const { edition } = (await import(`../../content/annual/${year}.ts`)) as { edition: AnnualEdition }

const ids = edition.watchlist.map((t) => t.anilist)
const response = await fetch("https://graphql.anilist.co", {
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify({
    query: "query ($ids: [Int]) { Page(perPage: 50) { media(id_in: $ids) { id coverImage { extraLarge } } } }",
    variables: { ids },
  }),
})
if (!response.ok) throw new Error(`AniList answered ${response.status}`)
const { data } = (await response.json()) as {
  data: { Page: { media: { id: number; coverImage: { extraLarge: string } }[] } }
}
const covers = new Map(data.Page.media.map((m) => [m.id, m.coverImage.extraLarge]))

const outDir = path.join("public/images/annual", String(year), "next")
mkdirSync(outDir, { recursive: true })
const temp = tempDir()

for (const { anilist, title } of edition.watchlist) {
  const url = covers.get(anilist)
  if (!url) throw new Error(`No AniList cover for ${title} (${anilist})`)
  const file = path.join(temp, String(anilist))
  await Bun.write(file, await fetch(url))
  execFileSync(FFMPEG, ["-v", "error", "-y", "-i", file, "-c:v", "libwebp", "-quality", "86", path.join(outDir, `${anilist}.webp`)])
  console.log(`${anilist}: ${title}`)
}
