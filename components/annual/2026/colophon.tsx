import { Card } from "./card"
import { edition, fmtDay, snapshot } from "./data"

export function Colophon() {
  const { music } = snapshot
  const offset = `UTC+${snapshot.timeZoneOffsetHours}`

  return (
    <Card id="colophon">
      <div className="colophon">
        <h2 id="colophon-title" className="title">
          How I counted
        </h2>
        <div className="colophon-cols">
          <p>
            <b>Dates.</b> 1 January to 31 December {edition.year}, in {offset}. Last updated{" "}
            {fmtDay(snapshot.generatedAt.slice(0, 10))}.
          </p>
          <p>
            <b>Titles.</b> A title counts if I finished a season, movie or book of it this year. It goes in the
            month I finished it. Rewatches only count if I finished them. Dropped seasons don&apos;t count, but
            their hours do.
          </p>
          <p>
            <b>Hours and episodes.</b> From Jellyfin. Pauses don&apos;t count. An episode counts after 60% of
            it. Movies I watched somewhere else are added by hand.
          </p>
          <p>
            <b>Words.</b> Reviews of this year&apos;s titles and this year&apos;s blog posts, without code or
            embeds.
          </p>
          <p>
            <b>Code.</b> GitHub contributions, including private repos. Downloads are from Modrinth.
          </p>
          {snapshot.browsing && (
            <p>
              <b>Browsing.</b> From Zen, since {fmtDay(snapshot.browsing.since)}. Redirects, reloads and local
              servers don&apos;t count. A few sites are hidden.
            </p>
          )}
          <p>
            <b>Minecraft.</b> From Prism Launcher&apos;s logs, including time in menus. A session is anything
            over five minutes.
          </p>
          <p>
            <b>Valorant.</b> Competitive only, all six acts of Season 2026, from tracker.gg on 19 Dec. The last
            act wasn&apos;t over yet.
          </p>
          {music && (
            <p>
              <b>Music.</b> From Spotify, up to {fmtDay(music.through)}. A play counts after 30 seconds.
            </p>
          )}
          <p>
            <b>Fonts.</b> Merriweather, Inter and Courier Prime.
          </p>
        </div>
      </div>
    </Card>
  )
}
