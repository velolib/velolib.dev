import { Audio } from "./audio"
import { Circulation } from "./circulation"
import { Colophon } from "./colophon"
import { Condition } from "./condition"
import { ContentsCard } from "./contents"
import { Cover } from "./cover"
import { DateDue } from "./date-due"
import { Goodbye } from "./goodbye"
import { Hours } from "./hours"
import { Makerspace } from "./makerspace"
import { Marginalia } from "./marginalia"
import { MatchMaps, MatchRecords } from "./match-records"
import { NextYear } from "./next-year"
import { NotAnime } from "./not-anime"
import { PlatesFirst, PlatesSecond } from "./plates"
import { ReadingRoom } from "./reading-room"
import { RealLife } from "./real-life"
import { SpecialCollections } from "./special-collections"
import { StaffPicks } from "./staff-picks"
import { Themes } from "./themes"
import { TOC } from "./toc"

type Placement = { Component: () => React.ReactNode; web: boolean; ig: boolean }

const PLACEMENTS: Partial<Record<string, Placement>> = {
  cover: { Component: Cover, web: true, ig: true },
  contents: {
    Component: () => <ContentsCard built={new Set(SECTIONS.map((s) => s.id))} />,
    web: true,
    ig: false,
  },
  "real-life": { Component: RealLife, web: true, ig: true },
  circulation: { Component: Circulation, web: true, ig: true },
  "not-anime": { Component: NotAnime, web: true, ig: true },
  "plates-1": { Component: PlatesFirst, web: true, ig: true },
  "plates-2": { Component: PlatesSecond, web: true, ig: true },
  hours: { Component: Hours, web: true, ig: true },
  "date-due": { Component: DateDue, web: true, ig: true },
  condition: { Component: Condition, web: true, ig: true },
  "staff-picks": { Component: StaffPicks, web: true, ig: true },
  themes: { Component: Themes, web: true, ig: true },
  marginalia: { Component: Marginalia, web: true, ig: true },
  audio: { Component: Audio, web: true, ig: true },
  "reading-room": { Component: ReadingRoom, web: true, ig: true },
  makerspace: { Component: Makerspace, web: true, ig: true },
  "match-records": { Component: MatchRecords, web: true, ig: true },
  "match-maps": { Component: MatchMaps, web: true, ig: true },
  "special-collections": { Component: SpecialCollections, web: true, ig: true },
  "next-year": { Component: NextYear, web: true, ig: true },
  colophon: { Component: Colophon, web: true, ig: false },
  goodbye: { Component: Goodbye, web: true, ig: true },
}

const placed = TOC.flatMap((entry) => {
  const placement = PLACEMENTS[entry.id]
  return placement ? [{ ...entry, ...placement }] : []
})

/** The web page's cards, in running order. */
export const SECTIONS = placed.filter((s) => s.web)

/** The Instagram carousel, one slide each. */
export const SLIDES = placed.filter((s) => s.ig)
