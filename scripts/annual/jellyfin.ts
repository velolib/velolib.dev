import { Database } from "bun:sqlite"
import { copyFileSync } from "node:fs"
import path from "node:path"

import type { AnnualSnapshot, AnnualTitle, DayKey } from "@/lib/annual/types"
import type { ReviewMatcher } from "./content"
import { tempDir } from "./temp"
import { dayKey, hourSlices, yearBounds } from "./time"

const JELLYFIN_DB = "C:/ProgramData/Jellyfin/Server/data/jellyfin.db"
const TICKS_PER_MINUTE = 600_000_000
/** A play counts as watched once it covers this much of the runtime. */
const WATCHED_RATIO = 0.6
/** Assumed runtimes for log rows whose item no longer exists in the library. */
const FALLBACK_RUNTIME = { Episode: 24, Movie: 110 }
/** Clients often drop and reconnect mid-play. Offline for longer than this means they really closed. */
const RECONNECT_MINUTES = 5
/** Below this, an unreviewed thing is noise (a sampled file, a mis-click). */
const UNREVIEWED_MIN_MINUTES = 30
const VIDEO_MEDIUMS = new Set(["Anime", "Live Action", "Animation", "Donghua"])

type Item = {
  type: "Episode" | "Movie"
  /** The series name for episodes, the title for movies. */
  group: string
  /** "Series - Episode" or the movie title, as Jellyfin logs it. */
  name: string
  key: string
  runtime: number
}

type Session = { item: Item; start: Date; minutes: number }

function loadSessions(): Session[] {
  // Jellyfin keeps the DB open, so read a copy.
  const copy = path.join(tempDir(), "jellyfin.db")
  copyFileSync(JELLYFIN_DB, copy)
  const db = new Database(copy, { readonly: true })

  const rows = db
    .query(
      `select Id, Type, Name, SeriesName, RunTimeTicks from BaseItems
       where Type like '%Episode' or Type like '%Movie'`
    )
    .all() as { Id: string; Type: string; Name: string; SeriesName: string | null; RunTimeTicks: number | null }[]

  const byId = new Map<string, Item>()
  const byName = new Map<string, Item>()
  for (const row of rows) {
    const type = row.Type.endsWith("Episode") ? "Episode" : "Movie"
    const name = type === "Episode" ? `${row.SeriesName} - ${row.Name}` : row.Name
    const item: Item = {
      type,
      group: type === "Episode" ? (row.SeriesName ?? row.Name) : row.Name,
      name,
      key: row.Id,
      runtime: row.RunTimeTicks ? row.RunTimeTicks / TICKS_PER_MINUTE : FALLBACK_RUNTIME[type],
    }
    byId.set(row.Id.replace(/-/g, "").toLowerCase(), item)
    byName.set(name, item)
  }

  // The library was re-added with new IDs, so old log rows only match by name.
  const resolve = (itemId: string | null, name: string): Item => {
    const found = (itemId && byId.get(itemId.toLowerCase())) || byName.get(name)
    if (found) return found
    const dash = name.indexOf(" - ")
    const type = dash === -1 ? "Movie" : "Episode"
    return {
      type,
      group: dash === -1 ? name : name.slice(0, dash),
      name,
      key: name,
      runtime: FALLBACK_RUNTIME[type],
    }
  }

  const events = db
    .query(
      `select Type, Name, ItemId, DateCreated from ActivityLogs
       where Type in ('VideoPlayback', 'VideoPlaybackStopped', 'SessionStarted', 'SessionEnded')
       order by DateCreated, Id`
    )
    .all() as { Type: string; Name: string; ItemId: string | null; DateCreated: string }[]
  db.close()

  const sessions: Session[] = []
  const open = new Map<string, { item: Item; start: Date }>()
  const offlineSince = new Map<string, Date>()

  const close = (device: string, at: Date) => {
    const current = open.get(device)
    if (!current) return
    open.delete(device)
    const elapsed = (at.getTime() - current.start.getTime()) / 60_000
    // Pauses inflate wall time, so a session never exceeds the runtime.
    sessions.push({ ...current, minutes: Math.max(0, Math.min(elapsed, current.item.runtime)) })
  }

  for (const event of events) {
    const at = new Date(`${event.DateCreated.replace(" ", "T").slice(0, 23)}Z`)

    // A client that closes mid-play logs no stop, so the play ends when it went offline.
    const connection = /^velo (is online|has disconnected) from (.+)$/.exec(event.Name)
    if (connection) {
      const [, state, device] = connection
      if (state === "has disconnected") {
        if (!offlineSince.has(device)) offlineSince.set(device, at)
      } else {
        const since = offlineSince.get(device)
        if (since && at.getTime() - since.getTime() > RECONNECT_MINUTES * 60_000) close(device, since)
        offlineSince.delete(device)
      }
      continue
    }

    // The greedy name group splits at the last " on ", which is where the device name begins.
    const match = /^velo (is playing|has finished playing) (.+) on (.+)$/.exec(event.Name)
    if (!match) continue
    const [, verb, name, device] = match
    // Playback without a new "is online" means the disconnect was only a blip.
    offlineSince.delete(device)
    const item = resolve(event.ItemId, name)

    if (verb === "is playing") {
      // A new play on the same device ends whatever was playing there.
      close(device, at)
      open.set(device, { item, start: at })
    } else if (open.get(device)?.item.key === item.key) {
      close(device, at)
    }
  }

  return sessions
}

export function jellyfinForYear(
  year: number,
  titles: AnnualTitle[],
  match: ReviewMatcher,
  titleBySlug: Map<string, string>,
  manual: { slug: string; day: DayKey; minutes: number }[],
  notWatched: string[]
) {
  const { start, end } = yearBounds(year)
  const sessions = loadSessions().filter(
    (s) => s.start >= start && s.start < end && !notWatched.includes(s.item.group)
  )

  // Sessions are grouped by review when one matches, else by Jellyfin's name.
  const slugOf = new Map<string, string | undefined>()
  const labelOf = (item: Item) => {
    if (!slugOf.has(item.key)) slugOf.set(item.key, match([item.group, item.name]))
    const slug = slugOf.get(item.key)
    return { slug, label: slug ? titleBySlug.get(slug)! : item.group }
  }

  const clock = Array.from({ length: 24 }, () => 0)
  const days: Record<DayKey, number> = {}
  const monthMinutes = Array.from({ length: 12 }, () => 0)
  const monthEpisodes = Array.from({ length: 12 }, () => 0)

  // Minutes per reviewed title per month, to find each month's most-watched.
  const monthTitles = Array.from({ length: 12 }, () => new Map<string, number>())

  for (const session of sessions) {
    const sessionEnd = new Date(session.start.getTime() + session.minutes * 60_000)
    const { slug } = labelOf(session.item)
    for (const slice of hourSlices(session.start, sessionEnd)) {
      const month = Number(slice.day.slice(5, 7)) - 1
      clock[slice.hour] += slice.minutes
      days[slice.day] = (days[slice.day] ?? 0) + slice.minutes
      monthMinutes[month] += slice.minutes
      if (slug) monthTitles[month].set(slug, (monthTitles[month].get(slug) ?? 0) + slice.minutes)
    }
  }

  // A watch is an item's total minutes over its runtime, rounded. That way
  // a paused-and-resumed episode counts once and a rewatch counts twice.
  const perItem = new Map<string, { item: Item; minutes: number; days: Map<DayKey, number> }>()
  for (const s of sessions) {
    const entry = perItem.get(s.item.key) ?? { item: s.item, minutes: 0, days: new Map() }
    entry.minutes += s.minutes
    const day = dayKey(s.start)
    entry.days.set(day, (entry.days.get(day) ?? 0) + s.minutes)
    perItem.set(s.item.key, entry)
  }

  let episodes = 0
  let movies = 0
  const binges = new Map<string, { day: DayKey; label: string; slug?: string; episodes: number }>()
  const groups = new Map<string, { slug?: string; episodes: number; minutes: number }>()

  for (const { item, minutes, days: itemDays } of perItem.values()) {
    const { slug, label } = labelOf(item)
    const group = groups.get(label) ?? { slug, episodes: 0, minutes: 0 }
    group.minutes += minutes
    groups.set(label, group)

    const threshold = item.runtime * WATCHED_RATIO
    if (minutes < threshold) continue
    const watches = Math.max(1, Math.round(minutes / item.runtime))

    if (item.type === "Movie") {
      movies += watches
      continue
    }

    episodes += watches
    group.episodes += watches
    const lastDay = [...itemDays.keys()].sort().at(-1)!
    monthEpisodes[Number(lastDay.slice(5, 7)) - 1] += watches

    for (const [day, dayMinutes] of itemDays) {
      if (dayMinutes < threshold) continue
      const key = `${day} ${label}`
      const binge = binges.get(key) ?? { day, label, slug, episodes: 0 }
      binge.episodes += 1
      binges.set(key, binge)
    }
  }

  const longest = [...binges.values()].sort((a, b) => b.episodes - a.episodes)[0]
  const meaningful = sessions.filter((s) => s.minutes >= 10)
  const moment = (s: Session | undefined) => {
    if (!s) return null
    const { slug, label } = labelOf(s.item)
    return { day: dayKey(s.start), title: label, ...(slug && { slug }) }
  }

  const jellyfinMinutes = sessions.reduce((n, s) => n + s.minutes, 0)
  const manualMinutes = manual.reduce((n, m) => n + m.minutes, 0)
  for (const m of manual) {
    days[m.day] = (days[m.day] ?? 0) + m.minutes
    monthMinutes[Number(m.day.slice(5, 7)) - 1] += m.minutes
  }

  const played = new Set([...groups.values()].map((g) => g.slug).filter(Boolean))
  const unreviewed = [...groups]
    .filter(([, g]) => !g.slug && g.minutes >= UNREVIEWED_MIN_MINUTES)
    .map(([name, g]) => ({ name, episodes: g.episodes, minutes: Math.round(g.minutes) }))
    .sort((a, b) => b.minutes - a.minutes)

  return {
    watching: {
      hours: Math.round((jellyfinMinutes + manualMinutes) / 60),
      episodes,
      movies: movies + manual.filter((m) => titles.find((t) => t.slug === m.slug)?.formats.includes("Movie")).length,
      clock: clock.map(Math.round),
      days: Object.fromEntries(
        Object.entries(days)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([d, m]) => [d, Math.round(m)])
      ),
      months: monthMinutes.map((minutes, i) => {
        const [slug, topMinutes] = [...monthTitles[i]].sort((a, b) => b[1] - a[1])[0] ?? []
        return {
          month: i + 1,
          minutes: Math.round(minutes),
          episodes: monthEpisodes[i],
          top: slug ? { slug, title: titleBySlug.get(slug)!, minutes: Math.round(topMinutes!) } : null,
        }
      }),
      longestBinge: longest
        ? { day: longest.day, title: longest.label, ...(longest.slug && { slug: longest.slug }), episodes: longest.episodes }
        : null,
      first: moment(meaningful[0]),
      last: moment(meaningful.at(-1)),
      unreviewed,
    } satisfies Partial<AnnualSnapshot["watching"]>,
    /** Reviewed video titles Jellyfin never played: candidates for manualWatches. */
    unseen: titles.filter(
      (t) => VIDEO_MEDIUMS.has(t.medium) && !played.has(t.slug) && !manual.some((m) => m.slug === t.slug)
    ),
  }
}
