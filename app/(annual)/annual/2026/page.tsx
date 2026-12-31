import Link from "next/link"
import type { Metadata } from "next"

import { snapshot, thumbOf, titles } from "@/components/annual/2026/data"
import { SECTIONS } from "@/components/annual/2026/sections"
import { buildPageMetadata } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "velolib Annual · Vol. 2026",
  description: `velo's 2026: ${snapshot.watching.titles.length} titles, ${snapshot.watching.hours} hours watched, ${snapshot.writing.words.toLocaleString("en-US")} words written.`,
  pathname: "/annual/2026",
  image: "/images/annual/2026/og.jpg",
  imageAlt: "The cover of velolib Annual, Vol. 2026",
})

/** Enough tiles to cover a large screen behind the tilted backdrop. */
const DESK_TILES = 160

export default function Vol2026Page() {
  return (
    <>
      <div className="desk-mosaic" aria-hidden>
        {Array.from({ length: DESK_TILES }, (_, i) => (
          <span key={i} style={{ backgroundImage: `url(${thumbOf(titles[i % titles.length].poster, 128)})` }} />
        ))}
      </div>
      <main className="stack">
        <nav className="typed" style={{ alignSelf: "flex-start", color: "var(--paper-shade)", fontSize: "0.85rem" }}>
          <Link href="/annual" style={{ color: "inherit" }}>
            ← velolib Annual
          </Link>
        </nav>
        {SECTIONS.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </main>
    </>
  )
}
