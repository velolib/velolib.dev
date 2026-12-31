import { Card } from "./card"
import { edition, fmt, fmtDay, MONTH_NAMES, snapshot } from "./data"
import { HourStrip } from "./hour-strip"

const trackUrl = (uri: string) => `https://open.spotify.com/track/${uri.split(":").at(-1)}`

const englishOf = (name: string) => edition.musicNames?.[name]
/** The artist in Latin script. The original spelling is on the top artists. */
const artistOf = (name: string) => englishOf(name) ?? name
/** "Anna Yanami (CV: Hikaru Tono)" → "Anna Yanami", where space is short. */
const withoutVoice = (name: string) => name.replace(/\s*\(CV: .*\)$/, "")
const byline = (track: string, artist: string) => [englishOf(track), artist].filter(Boolean).join(" · ")

export function Audio() {
  const { music } = snapshot

  if (!music) return null

  const [topArtist, ...artists] = music.topArtists

  return (
    <Card id="audio">
      <div className="audio">
        <div className="audio-head">
          <h2 id="audio-title" className="title">
            <span className="num">{fmt(Math.round(music.minutes / 60))}</span> hours of music
          </h2>
          <p className="title-sub">
            {fmt(music.plays)} plays, up to {fmtDay(music.through)}.
          </p>
        </div>

        {topArtist && (
          <div className="audio-top">
            <p className="kicker">Top artist</p>
            <p className="title audio-artist">
              {topArtist.name}
              {englishOf(topArtist.name) && <span className="audio-english">{englishOf(topArtist.name)}</span>}
            </p>
            <p className="typed audio-sub">
              {fmt(topArtist.minutes)} min · {fmt(topArtist.plays)} plays
            </p>
            <ol className="typed audio-artists" start={2}>
              {artists.slice(0, 4).map((a) => (
                <li key={a.name}>
                  {a.name}
                  {englishOf(a.name) && <span className="audio-english">{englishOf(a.name)}</span>}
                </li>
              ))}
            </ol>
          </div>
        )}

        <ol className="audio-tracks">
          {music.topTracks.map((t, i) => (
            <li key={t.uri} className="on-lines">
              <span className="typed audio-rank">{i + 1}</span>
              <a href={trackUrl(t.uri)} className="audio-track" target="_blank" rel="noreferrer">
                <span className="audio-track-name">{t.name}</span>
                <span className="audio-track-artist">{byline(t.name, artistOf(t.artist))}</span>
              </a>
              <span className="typed audio-plays">{t.plays}×</span>
            </li>
          ))}
        </ol>

        <ol className="audio-months" aria-label="Most played song each month">
          {music.monthly.map((m) => (
            <li key={m.month}>
              <span className="typed audio-month">{MONTH_NAMES[m.month - 1].slice(0, 3)}</span>
              <span className="audio-month-track">{m.track}</span>
              <span className="audio-month-by">{byline(m.track, withoutVoice(artistOf(m.artist)))}</span>
            </li>
          ))}
        </ol>

        <figure className="audio-hours">
          <figcaption className="typed">By hour</figcaption>
          <HourStrip values={music.clock} ink="var(--stamp-sky)" label="Minutes of music by hour of day" unit="min" />
        </figure>
      </div>
    </Card>
  )
}
