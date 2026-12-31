import { edition, snapshot } from "./data"

type Entry = {
  id: string
  name: string
  /** Front and back matter has no section number. */
  unnumbered?: boolean
  /** A second card for the same section: it gets a page, but no line in the contents. */
  continued?: boolean
}

export type TocEntry = Entry & { number: string | null }

// Vol. 2026's running order. Section and page numbers follow it. Each built
// entry is one card on the web page and one Instagram slide (see sections.tsx).
const ALL: Entry[] = [
  { id: "cover", name: "Cover", unnumbered: true },
  { id: "contents", name: "Contents", unnumbered: true },
  { id: "real-life", name: "Real life" },
  { id: "circulation", name: "What I watched" },
  { id: "not-anime", name: "Not anime" },
  { id: "plates-1", name: "Monthly highlights" },
  { id: "plates-2", name: "Monthly highlights", continued: true },
  { id: "hours", name: "When I watched" },
  { id: "date-due", name: "Watching and coding" },
  { id: "condition", name: "Ratings" },
  { id: "staff-picks", name: "Gem, Mid & Slop" },
  { id: "themes", name: "Openings and endings" },
  { id: "marginalia", name: "Writing" },
  { id: "audio", name: "Music" },
  { id: "reading-room", name: "Browsing" },
  { id: "makerspace", name: "Minecraft" },
  { id: "match-records", name: "Valorant" },
  { id: "match-maps", name: "Valorant maps", continued: true },
  { id: "special-collections", name: "Projects" },
  { id: "next-year", name: "Next year" },
  { id: "colophon", name: "How I counted", unnumbered: true },
  { id: "goodbye", name: "See you next year", unnumbered: true },
]

/** Cards whose data can be missing. */
const HAS_DATA: Record<string, boolean> = {
  "real-life": edition.irl.length > 0,
  "plates-1": edition.plates.length > 0,
  "plates-2": edition.plates.length > 0,
  themes: edition.themes.length > 0,
  "next-year": edition.watchlist.length > 0,
  audio: snapshot.music != null,
  "reading-room": snapshot.browsing != null,
  makerspace: snapshot.minecraft != null,
  "match-records": edition.valorant != null,
  "match-maps": edition.valorant != null,
}

const present = ALL.filter((entry) => HAS_DATA[entry.id] ?? true)
const isNewSection = (entry: Entry) => !entry.unnumbered && !entry.continued

/** This volume's entries. Numbers stay contiguous when optional ones are absent. */
export const TOC: TocEntry[] = present.map((entry, i) => ({
  ...entry,
  number: entry.unnumbered
    ? null
    : String(present.slice(0, i + 1).filter(isNewSection).length).padStart(2, "0"),
}))

export const pageOf = (id: string) => TOC.findIndex((s) => s.id === id) + 1
