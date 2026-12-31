import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { gunzipSync } from "node:zlib"

import type { AnnualMinecraft } from "@/lib/annual/types"
import { dayKey, hourSlices, OFFSET_HOURS, yearBounds } from "./time"

const INSTANCES = path.join(process.env.APPDATA ?? "", "PrismLauncher", "instances")

/** A launch shorter than this is a crash or a quick test, not a session. */
const SESSION_MIN = 5

const TIME = /^\[(\d\d):(\d\d):(\d\d)\]/
const VERSION = /Loading Minecraft (\S+)|Minecraft Version: (\S+)|minecraft (\d+\.\d+(?:\.\d+)?)/i

type Session = { instance: string; start: Date; minutes: number; version: string | null }

/** The log's first and last timestamps, as local wall-clock seconds. Logs carry no date. */
function span(text: string) {
  let first: number | null = null
  let last: number | null = null
  for (const line of text.split("\n")) {
    const m = TIME.exec(line)
    if (!m) continue
    const s = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])
    first ??= s
    last = s
  }
  if (first == null || last == null) return null
  // A session past midnight wraps the clock.
  return { first, seconds: last >= first ? last - first : last + 86_400 - first }
}

/** Local date + local seconds of day → the UTC instant. */
function localInstant(day: string, seconds: number) {
  const [y, m, d] = day.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d) + seconds * 1000 - OFFSET_HOURS * 3_600_000)
}

function sessionsOf(instance: string, logs: string): Session[] {
  const sessions: Session[] = []
  for (const file of readdirSync(logs)) {
    // Archived logs are named for the day they ran: 2026-01-18-2.log.gz.
    // latest.log is the last run; its modified time dates it.
    const archived = /^(\d{4}-\d\d-\d\d)-\d+\.log\.gz$/.exec(file)
    const full = path.join(logs, file)
    let day: string
    let text: string
    if (archived) {
      day = archived[1]
      const bytes = readFileSync(full)
      // Some launchers leave an archived log uncompressed or empty despite the name.
      const gzipped = bytes[0] === 0x1f && bytes[1] === 0x8b
      try {
        text = (gzipped ? gunzipSync(bytes) : bytes).toString("utf8")
      } catch {
        continue
      }
    } else if (file === "latest.log") {
      day = dayKey(statSync(full).mtime)
      text = readFileSync(full, "utf8")
    } else continue
    const s = span(text)
    if (!s) continue
    const v = VERSION.exec(text.slice(0, 20_000))
    sessions.push({
      instance,
      start: localInstant(day, s.first),
      minutes: s.seconds / 60,
      version: v ? (v[1] ?? v[2] ?? v[3]) : null,
    })
  }
  return sessions
}

export function minecraftForYear(year: number, names: Record<string, string>): AnnualMinecraft | null {
  if (!existsSync(INSTANCES)) return null
  const { start, end } = yearBounds(year)

  const sessions = readdirSync(INSTANCES)
    .flatMap((folder) =>
      [".minecraft", "minecraft"]
        .map((d) => path.join(INSTANCES, folder, d, "logs"))
        .filter(existsSync)
        .flatMap((logs) => sessionsOf(names[folder] ?? folder, logs))
    )
    .filter((s) => s.start >= start && s.start < end)
    .sort((a, b) => a.start.getTime() - b.start.getTime())

  const days: Record<string, number> = {}
  const clock = Array.from({ length: 24 }, () => 0)
  const instances = new Map<string, { minutes: number; sessions: number; version: string | null }>()
  let longest: AnnualMinecraft["longest"] = null

  for (const s of sessions) {
    for (const slice of hourSlices(s.start, new Date(s.start.getTime() + s.minutes * 60_000))) {
      days[slice.day] = (days[slice.day] ?? 0) + slice.minutes
      clock[slice.hour] += slice.minutes
    }
    const entry = instances.get(s.instance) ?? { minutes: 0, sessions: 0, version: null }
    entry.minutes += s.minutes
    if (s.minutes >= SESSION_MIN) entry.sessions++
    // Sessions run oldest first, so this ends on the version played last.
    entry.version = s.version ?? entry.version
    instances.set(s.instance, entry)
    if (!longest || s.minutes > longest.minutes) {
      longest = { day: dayKey(s.start), minutes: Math.round(s.minutes), instance: s.instance }
    }
  }

  const round = (n: number) => Math.round(n)
  return {
    minutes: round(sessions.reduce((n, s) => n + s.minutes, 0)),
    sessions: sessions.filter((s) => s.minutes >= SESSION_MIN).length,
    days: Object.fromEntries(Object.entries(days).map(([d, m]) => [d, round(m)])),
    clock: clock.map(round),
    instances: [...instances]
      .map(([name, e]) => ({ name, minutes: round(e.minutes), sessions: e.sessions, version: e.version }))
      .sort((a, b) => b.minutes - a.minutes),
    longest,
  }
}
