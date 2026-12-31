import Image from "next/image"

import type { AnnualTheme } from "@/lib/annual/types"
import { Card } from "./card"
import { edition, nameBySlug, themeImageOf } from "./data"

const GROUPS = [
  { kind: "OP", label: "Openings" },
  { kind: "ED", label: "Endings" },
] as const

function Theme({ theme, src }: { theme: AnnualTheme; src: string }) {
  const byline = [edition.musicNames?.[theme.song], theme.artist].filter(Boolean).join(" · ")
  return (
    <li className="plate theme">
      <a
        href={`https://open.spotify.com/track/${theme.track}`}
        className="plate-photo"
        target="_blank"
        rel="noreferrer"
        aria-label={`${theme.song} by ${theme.artist} on Spotify`}
      >
        <Image src={src} alt="" fill sizes="(min-width: 1100px) 360px, 45vw" />
      </a>
      <div className="theme-text">
        {theme.caption && <p className="theme-caption">{theme.caption}</p>}
        <p className="theme-song">{theme.song}</p>
        <p className="theme-from">{byline}</p>
        <p className="theme-from">
          <i>{nameBySlug.get(theme.slug)}</i>
        </p>
      </div>
    </li>
  )
}

export function Themes() {
  return (
    <Card id="themes">
      <div className="themes">
        <h2 id="themes-title" className="title">
          Best openings and endings
        </h2>
        <div className="themes-groups">
          {GROUPS.map(({ kind, label }) => (
            <section key={kind} aria-label={label}>
              <h3 className="typed themes-label">{label}</h3>
              <ul>
                {edition.themes
                  .filter((t) => t.kind === kind)
                  .map((theme, i) => (
                    <Theme key={theme.track} theme={theme} src={themeImageOf(kind, i + 1)} />
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Card>
  )
}
