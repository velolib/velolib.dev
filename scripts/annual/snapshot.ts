// Freezes one velolib Annual volume's stats into content/annual/<year>.snapshot.json
// and prints a report to check before committing.
//
//   bun scripts/annual/snapshot.ts 2026 [--spotify <export folder>]
//
// It runs locally only: it reads the Jellyfin DB, the Zen browser history and
// Prism Launcher's logs, and calls `gh`.

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import type { AnnualEdition, AnnualSnapshot, Tier } from "@/lib/annual/types"
import { REVIEW_ENJOYMENTS } from "@/lib/review-taxonomy"
import { browsingForYear } from "./browsing"
import { codeForYear, projectsForYear } from "./code"
import {
  loadReviews,
  reviewMatcher,
  rewatchesForYear,
  titlesForYear,
  unfinishedForYear,
  writingForYear,
} from "./content"
import { jellyfinForYear } from "./jellyfin"
import { minecraftForYear } from "./minecraft"
import { musicForYear } from "./spotify"
import { OFFSET_HOURS, yearBounds } from "./time"

const year = Number(process.argv[2])
if (!Number.isInteger(year)) throw new Error("usage: snapshot.ts <year> [--spotify <dir>]")
const spotifyFlag = process.argv.indexOf("--spotify")
const spotifyDir = spotifyFlag === -1 ? undefined : process.argv[spotifyFlag + 1]

// Hosts to keep off the public top-sites list. The repo is public too, so the
// names live in .env.local. Set it to nothing to hide none.
if (process.env.ANNUAL_HIDDEN_SITES === undefined)
  throw new Error("Set ANNUAL_HIDDEN_SITES in .env.local: hosts to keep off the page, separated by commas")
const hiddenSites = process.env.ANNUAL_HIDDEN_SITES.split(",").map((host) => host.trim()).filter(Boolean)

const { edition } = (await import(`../../content/annual/${year}.ts`)) as { edition: AnnualEdition }
const outFile = path.join(process.cwd(), "content", "annual", `${year}.snapshot.json`)
const previous: AnnualSnapshot | undefined = existsSync(outFile)
  ? JSON.parse(readFileSync(outFile, "utf8"))
  : undefined

const reviews = await loadReviews()
const titles = titlesForYear(reviews, year)
const jellyfin = jellyfinForYear(
  year,
  titles,
  reviewMatcher(reviews, edition.jellyfinAliases),
  new Map(reviews.map((r) => [r.slug, String(r.data.title)])),
  edition.manualWatches,
  edition.notWatched ?? []
)
const code = codeForYear(year)
const web = browsingForYear(year, hiddenSites)

const snapshot: AnnualSnapshot = {
  year,
  generatedAt: new Date().toISOString(),
  cutoff: new Date(Math.min(Date.now(), yearBounds(year).end.getTime())).toISOString(),
  timeZoneOffsetHours: OFFSET_HOURS,
  watching: {
    titles,
    ongoing: unfinishedForYear(reviews, year, "Watching"),
    dropped: unfinishedForYear(reviews, year, "Dropped"),
    rewatches: rewatchesForYear(reviews, year),
    ...jellyfin.watching,
  },
  writing: await writingForYear(reviews, titles, year),
  code,
  projects: await projectsForYear(edition, code),
  // A run without --spotify keeps the music already in the snapshot.
  music: spotifyDir ? await musicForYear(spotifyDir, year) : (previous?.music ?? null),
  // On a machine without the browser or launcher, keep what's already frozen.
  browsing: web?.browsing ?? previous?.browsing ?? null,
  minecraft: minecraftForYear(year, edition.instanceNames ?? {}) ?? previous?.minecraft ?? null,
}

writeFileSync(outFile, `${JSON.stringify(snapshot, null, 2)}\n`)

// ---- Report ---------------------------------------------------------------

const w = snapshot.watching
const count = <T,>(xs: T[], key: (x: T) => string) =>
  Object.entries(xs.reduce<Record<string, number>>((acc, x) => ((acc[key(x)] = (acc[key(x)] ?? 0) + 1), acc), {}))
    .map(([k, v]) => `${k} ${v}`)
    .join(", ")

const lines = [
  `velolib Annual · Vol. ${year} snapshot → ${path.relative(process.cwd(), outFile)}`,
  "",
  `WATCHING  ${w.titles.length} titles, ${w.titles.reduce((n, t) => n + t.pieces, 0)} pieces, ${w.hours} h, ${w.episodes} episodes, ${w.movies} movies`,
  `  medium: ${count(w.titles, (t) => t.medium)}`,
  `  status: ${count(w.titles, (t) => t.status)}`,
  `  rewatches: ${w.rewatches.length} (${w.rewatches.map((r) => r.title + (r.part ? ` ${r.part}` : "")).join("; ")})`,
  `  first: ${w.first?.day} ${w.first?.title} · last: ${w.last?.day} ${w.last?.title}`,
  `  longest binge: ${w.longestBinge?.episodes} eps of ${w.longestBinge?.title} on ${w.longestBinge?.day}`,
  `  busiest hour: ${w.clock.indexOf(Math.max(...w.clock))}:00 · busiest month: ${[...w.months].sort((a, b) => b.minutes - a.minutes)[0].month}`,
  "",
  `STILL WATCHING (not counted until the review's status changes)`,
  ...(w.ongoing.length
    ? w.ongoing.map((o) => `  ${o.slug}${o.part ? ` ${o.part}` : ""}, last watched ${o.lastWatched}`)
    : ["  none"]),
  "",
  `DROPPED (hours count, the season or movie doesn't)`,
  ...(w.dropped.length
    ? w.dropped.map((d) => `  ${d.slug}${d.part ? ` ${d.part}` : ""}, last watched ${d.lastWatched}`)
    : ["  none"]),
  "",
  `WATCHED, NOT REVIEWED (≥30 min)`,
  ...w.unreviewed.map((u) => `  ${u.name} — ${u.episodes} eps, ${u.minutes} min`),
  "",
  `REVIEWED BUT NOT IN JELLYFIN → add to manualWatches (or jellyfinAliases if the name differs)`,
  ...jellyfin.unseen.map((t) => `  ${t.slug} (${t.medium}, finished ${t.finish})`),
  "",
  `UNRATED DRAFTS (finish these before the final snapshot)`,
  `  ${w.titles.filter((t) => t.quality == null).map((t) => t.slug).join(", ") || "none"}`,
  "",
  `PICK CANDIDATES (first half of quality; enjoyment, then rating)`,
  ...(["Gem", "Mid", "Slop"] as Tier[]).map((tier) => {
    const ranked = w.titles
      .filter((t) => t.quality?.startsWith(`${tier}-`))
      .sort(
        (a, b) =>
          REVIEW_ENJOYMENTS.indexOf(a.enjoyment!) - REVIEW_ENJOYMENTS.indexOf(b.enjoyment!) ||
          b.rating! - a.rating!
      )
    return `  ${tier} (${ranked.length}): ${ranked
      .slice(0, 6)
      .map((t) => `${t.slug} [${t.quality}, ${t.enjoyment}, ${t.rating}]`)
      .join(" · ")}`
  }),
  "",
  `WRITING  ${snapshot.writing.words} words (${snapshot.writing.reviewWords} in ${snapshot.writing.reviews} reviews, ${snapshot.writing.postWords} in ${snapshot.writing.posts.length} posts)`,
  `  longest review: ${snapshot.writing.longestReview?.title} (${snapshot.writing.longestReview?.words})`,
  "",
  `CODE  ${code.contributions} contributions on ${Object.keys(code.days).length} days`,
  ...snapshot.projects.map((p) => `  ${p.slug}: ${p.commits} commits${p.downloads != null ? `, ${p.downloads} downloads` : ""}`),
  "",
  snapshot.music
    ? `MUSIC  ${snapshot.music.minutes} min, ${snapshot.music.plays} plays, through ${snapshot.music.through}. #1 ${snapshot.music.topArtists[0]?.name}`
    : `MUSIC  none yet. Re-run with --spotify <export folder>`,
  "",
  snapshot.browsing
    ? `BROWSING  ${snapshot.browsing.visits} pages on ${Object.keys(snapshot.browsing.days).length} days since ${snapshot.browsing.since}, ${snapshot.browsing.sites} sites, ${snapshot.browsing.videos} YouTube videos, ${snapshot.browsing.searches} searches`
    : `BROWSING  no Zen profile found`,
  ...(web
    ? [
        `  TOP HOSTS (add any to ANNUAL_HIDDEN_SITES in .env.local to keep them off the page; [hidden] = already hidden)`,
        ...web.allHosts
          .slice(0, 25)
          .map(([host, n]) => `    ${String(n).padStart(6)}  ${host}${hiddenSites.includes(host) ? " [hidden]" : ""}`),
      ]
    : []),
  "",
  snapshot.minecraft
    ? `MINECRAFT  ${Math.round(snapshot.minecraft.minutes / 60)} h, ${snapshot.minecraft.sessions} sessions on ${Object.keys(snapshot.minecraft.days).length} days. Longest: ${snapshot.minecraft.longest?.minutes} min of ${snapshot.minecraft.longest?.instance} on ${snapshot.minecraft.longest?.day}`
    : `MINECRAFT  no Prism Launcher found`,
  ...(snapshot.minecraft?.instances ?? []).map(
    (i) => `  ${i.name}: ${Math.round(i.minutes / 60)} h, ${i.sessions} sessions${i.version ? ` (${i.version})` : ""}`
  ),
]
console.log(lines.join("\n"))
