import { Database } from "bun:sqlite"
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

import type { AnnualBrowsing } from "@/lib/annual/types"
import { tempDir } from "./temp"
import { dayKey, localHour, yearBounds } from "./time"

const PROFILES = path.join(process.env.APPDATA ?? "", "zen", "Profiles")

/** Firefox visit types that mean "I opened this": link, typed, bookmark. */
const OPENED = [1, 2, 3]

const SEARCH = [
  /^https:\/\/(www\.)?google\.[a-z.]+\/search\?/,
  /^https:\/\/(www\.)?bing\.com\/search\?/,
  /^https:\/\/(html\.)?duckduckgo\.com\/\?.*q=/,
]

function videoId(url: string) {
  return (
    /^https:\/\/(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/.exec(url)?.[1] ??
    /^https:\/\/(?:www\.|m\.)?youtube\.com\/shorts\/([\w-]{11})/.exec(url)?.[1] ??
    /^https:\/\/youtu\.be\/([\w-]{11})/.exec(url)?.[1] ??
    null
  )
}

/** The profile with the biggest history, which is the one in use. */
function placesFile() {
  if (!existsSync(PROFILES)) return null
  const files = readdirSync(PROFILES)
    .map((p) => path.join(PROFILES, p, "places.sqlite"))
    .filter(existsSync)
    .sort((a, b) => statSync(b).size - statSync(a).size)
  return files[0] ?? null
}

/**
 * Reads Zen's places.sqlite (Firefox format). The browser keeps it open, so
 * it reads a copy, with the write-ahead log alongside so recent visits count.
 * The report gets every host; the snapshot keeps the top 10 not in `hidden`.
 */
export function browsingForYear(year: number, hidden: string[]) {
  const source = placesFile()
  if (!source) return null

  const copy = path.join(tempDir(), "places.sqlite")
  copyFileSync(source, copy)
  if (existsSync(`${source}-wal`)) copyFileSync(`${source}-wal`, `${copy}-wal`)

  const db = new Database(copy)
  const { start, end } = yearBounds(year)
  const rows = db
    .query(
      `SELECT v.visit_date AS at, p.url AS url
       FROM moz_historyvisits v
       JOIN moz_places p ON p.id = v.place_id
       WHERE v.visit_date >= ? AND v.visit_date < ? AND v.visit_type IN (${OPENED.join(",")})
       ORDER BY v.visit_date`
    )
    .all(start.getTime() * 1000, end.getTime() * 1000) as { at: number; url: string }[]
  db.close()

  const days: Record<string, number> = {}
  const clock = Array.from({ length: 24 }, () => 0)
  const hosts = new Map<string, number>()
  const videos = new Set<string>()
  let visits = 0
  let searches = 0

  for (const row of rows) {
    if (!/^https?:\/\//.test(row.url)) continue
    const host = new URL(row.url).hostname.replace(/^www\./, "")
    // Local dev servers and machines on the LAN aren't sites.
    if (!host.includes(".") || /^\d+\.\d+\.\d+\.\d+$/.test(host)) continue
    const at = new Date(row.at / 1000)
    visits++
    days[dayKey(at)] = (days[dayKey(at)] ?? 0) + 1
    clock[localHour(at)]++
    hosts.set(host, (hosts.get(host) ?? 0) + 1)
    const video = videoId(row.url)
    if (video) videos.add(video)
    if (SEARCH.some((re) => re.test(row.url))) searches++
  }

  const ranked = [...hosts].sort((a, b) => b[1] - a[1])
  const hide = new Set(hidden)
  const browsing: AnnualBrowsing = {
    browser: "Zen",
    since: Object.keys(days).sort()[0] ?? `${year}-01-01`,
    visits,
    days,
    clock,
    sites: hosts.size,
    topSites: ranked
      .filter(([host]) => !hide.has(host))
      .slice(0, 10)
      .map(([host, n]) => ({ host, visits: n })),
    videos: videos.size,
    searches,
  }
  return { browsing, allHosts: ranked }
}
