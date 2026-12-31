import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import type { AnnualMusic } from "@/lib/annual/types"
import { dayKey, hourSlices, yearBounds } from "./time"

/** Spotify counts a stream from 30 seconds. */
const PLAY_MS = 30_000

type Stream = {
  ts: string
  ms_played: number
  master_metadata_track_name: string | null
  master_metadata_album_artist_name: string | null
  spotify_track_uri: string | null
}

/**
 * Reads the Extended Streaming History export (the folder that holds
 * Streaming_History_Audio_*.json). Podcasts and videos are left out.
 */
export async function musicForYear(dir: string, year: number): Promise<AnnualMusic> {
  const files = (await readdir(dir)).filter((f) => /^Streaming_History_Audio_.*\.json$/.test(f))
  if (files.length === 0) throw new Error(`${dir}: no Streaming_History_Audio_*.json files`)

  const { start, end } = yearBounds(year)
  const streams = (
    await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as Stream[]))
  )
    .flat()
    .filter((s) => s.spotify_track_uri && s.master_metadata_track_name)
    .map((s) => ({ ...s, at: new Date(s.ts) }))
    .filter((s) => s.at >= start && s.at < end)
    .sort((a, b) => a.at.getTime() - b.at.getTime())

  const clock = Array.from({ length: 24 }, () => 0)
  const tracks = new Map<string, { name: string; artist: string; uri: string; ms: number; plays: number }>()
  const artists = new Map<string, { name: string; ms: number; plays: number }>()
  const monthly = Array.from({ length: 12 }, () => new Map<string, number>())

  for (const s of streams) {
    // `ts` is when the stream ended.
    const begin = new Date(s.at.getTime() - s.ms_played)
    for (const slice of hourSlices(begin, s.at)) clock[slice.hour] += slice.minutes

    const uri = s.spotify_track_uri!
    const artist = s.master_metadata_album_artist_name ?? "Unknown"
    const played = s.ms_played >= PLAY_MS ? 1 : 0
    const track = tracks.get(uri) ?? { name: s.master_metadata_track_name!, artist, uri, ms: 0, plays: 0 }
    track.ms += s.ms_played
    track.plays += played
    tracks.set(uri, track)

    const a = artists.get(artist) ?? { name: artist, ms: 0, plays: 0 }
    a.ms += s.ms_played
    a.plays += played
    artists.set(artist, a)

    if (played) {
      const month = monthly[Number(dayKey(s.at).slice(5, 7)) - 1]
      month.set(uri, (month.get(uri) ?? 0) + 1)
    }
  }

  const minutes = (ms: number) => Math.round(ms / 60_000)
  return {
    through: streams.length ? dayKey(streams.at(-1)!.at) : `${year}-01-01`,
    minutes: minutes(streams.reduce((n, s) => n + s.ms_played, 0)),
    plays: streams.filter((s) => s.ms_played >= PLAY_MS).length,
    topArtists: [...artists.values()]
      .sort((a, b) => b.ms - a.ms)
      .slice(0, 10)
      .map((a) => ({ name: a.name, minutes: minutes(a.ms), plays: a.plays })),
    topTracks: [...tracks.values()]
      .sort((a, b) => b.plays - a.plays || b.ms - a.ms)
      .slice(0, 10)
      .map((t) => ({ name: t.name, artist: t.artist, uri: t.uri, minutes: minutes(t.ms), plays: t.plays })),
    monthly: monthly.flatMap((counts, i) => {
      const top = [...counts].sort((a, b) => b[1] - a[1])[0]
      if (!top) return []
      const track = tracks.get(top[0])!
      return [{ month: i + 1, track: track.name, artist: track.artist, plays: top[1] }]
    }),
    clock: clock.map(Math.round),
  }
}
