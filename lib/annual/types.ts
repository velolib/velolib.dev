// The velolib Annual data contract. It's shared by every volume.
// The snapshot script writes `AnnualSnapshot`. Each volume's hand-written
// `content/annual/<year>.ts` exports an `AnnualEdition`. Visual components
// are per-volume and are never shared between years.

import type {
  REVIEW_ENJOYMENTS,
  REVIEW_FORMATS,
  REVIEW_GENRES,
  REVIEW_IMPACTS,
  REVIEW_MEDIUMS,
  REVIEW_QUALITIES,
  REVIEW_STATUSES,
} from "@/lib/review-taxonomy"

export type Tier = "Gem" | "Mid" | "Slop"

/** A YYYY-MM-DD date in the volume's time zone. */
export type DayKey = string

export type AnnualTitle = {
  slug: string
  title: string
  poster: string
  medium: (typeof REVIEW_MEDIUMS)[number]
  formats: (typeof REVIEW_FORMATS)[number][]
  genres: (typeof REVIEW_GENRES)[number][]
  /** These four are null while the review is still an unrated draft. */
  quality: (typeof REVIEW_QUALITIES)[number] | null
  enjoyment: (typeof REVIEW_ENJOYMENTS)[number] | null
  impact: (typeof REVIEW_IMPACTS)[number] | null
  rating: number | null
  status: (typeof REVIEW_STATUSES)[number]
  /** Seasons/movies/OVAs finished this year. A review without parts counts as 1. */
  pieces: number
  /** The earliest start date among this year's pieces. */
  start: DayKey
  /** The latest finish date among this year's pieces. */
  finish: DayKey
}

export type AnnualSnapshot = {
  year: number
  generatedAt: string
  /** The last moment counted, as an ISO string. */
  cutoff: string
  timeZoneOffsetHours: number

  watching: {
    titles: AnnualTitle[]
    /** Seasons and movies started but not finished. They aren't in `titles`, but their hours count. */
    ongoing: { slug: string; title: string; part?: string; lastWatched: DayKey }[]
    /** Seasons and movies dropped this year. Same rule: not in `titles`, but their hours count. */
    dropped: { slug: string; title: string; part?: string; lastWatched: DayKey }[]
    /** Rewatches finished this year, from <Rewatched /> notes. */
    rewatches: { slug: string; title: string; part?: string; finish: DayKey }[]
    /** Hours of video, Jellyfin playback plus hand-entered runtimes. */
    hours: number
    /** Episodes played at least 60% through. Rewatches included. */
    episodes: number
    movies: number
    /** Minutes watched per hour of the day, index 0 = 00:00–00:59. */
    clock: number[]
    /** Minutes watched per day. */
    days: Record<DayKey, number>
    months: {
      month: number
      minutes: number
      episodes: number
      /** The reviewed title with the most minutes that month. */
      top: { slug: string; title: string; minutes: number } | null
    }[]
    /** `slug` is set when the title has a review. */
    longestBinge: { day: DayKey; title: string; slug?: string; episodes: number } | null
    first: { day: DayKey; title: string; slug?: string } | null
    last: { day: DayKey; title: string; slug?: string } | null
    /** Things Jellyfin played that have no review. */
    unreviewed: { name: string; episodes: number; minutes: number }[]
  }

  writing: {
    words: number
    reviewWords: number
    postWords: number
    reviews: number
    posts: { slug: string; title: string; pubDate: DayKey; words: number }[]
    longestReview: { slug: string; title: string; words: number } | null
    /** The five longest reviews, longest first. */
    topReviews: { slug: string; title: string; words: number }[]
  }

  code: {
    contributions: number
    /** Contributions per day. */
    days: Record<DayKey, number>
    repos: { repo: string; commits: number }[]
  }

  projects: {
    slug: string
    commits: number
    downloads?: number
  }[]

  music: AnnualMusic | null
  /** Null when the browser profile isn't on this machine. */
  browsing: AnnualBrowsing | null
  /** Null when Prism Launcher isn't on this machine. */
  minecraft: AnnualMinecraft | null
}

/**
 * A game's season stats, copied by hand from a stats site (Vol. 2026: tracker.gg),
 * since no API keeps a full year of match history. One entry per act.
 */
export type AnnualValorant = {
  source: string
  season: string
  queue: string
  acts: {
    act: string
    /** Highest rank reached in the act. */
    peak: string
    hours: number
    wins: number
    winPct: number
    kd: number
    hsPct: number
    topAgent: string
    agents: {
      name: string
      hours: number
      matches: number
      winPct: number
      kd: number
      adr: number
      acs: number
      hsPct: number
      kast: number
    }[]
    maps: { name: string; wins: number; losses: number; kd: number; adr: number; acs: number }[]
  }[]
}

/** From the browser's own history database. */
export type AnnualBrowsing = {
  browser: string
  /** The first day of the year the history still covers. */
  since: DayKey
  /** Pages opened by clicking, typing or a bookmark. Redirects, reloads and embeds don't count. */
  visits: number
  days: Record<DayKey, number>
  clock: number[]
  /** Distinct hosts visited. */
  sites: number
  /** Most visited hosts, with the edition's hidden ones left out. */
  topSites: { host: string; visits: number }[]
  /** Distinct YouTube videos opened. */
  videos: number
  searches: number
}

/** From Prism Launcher's per-instance game logs. */
export type AnnualMinecraft = {
  /** Time with the game open, launch to quit. */
  minutes: number
  /** Launches that stayed open at least five minutes. */
  sessions: number
  /** Minutes per day. */
  days: Record<DayKey, number>
  clock: number[]
  instances: { name: string; minutes: number; sessions: number; version: string | null }[]
  longest: { day: DayKey; minutes: number; instance: string } | null
}

export type AnnualMusic = {
  /** The streaming-history export only covers plays up to its request date. */
  through: DayKey
  minutes: number
  plays: number
  topArtists: { name: string; minutes: number; plays: number }[]
  topTracks: {
    name: string
    artist: string
    uri: string
    minutes: number
    plays: number
  }[]
  monthly: { month: number; track: string; artist: string; plays: number }[]
  clock: number[]
}

export type AnnualPick = {
  slug: string
  blurb: string
  /** A shorter cut of the blurb for the Instagram slide, which has a third of the room. */
  igBlurb?: string
  runnersUp: string[]
}

/** One still per month. Every plate lives at /images/annual/{year}/plates/{MM}.webp. */
export type AnnualPlate = {
  month: number
  /** The review it's from, when there is one. */
  slug?: string
  /** Shown instead of the review's title, or when there's no review. */
  title?: string
  /** Grab it from the Jellyfin file: "S01E12" (or "Movie"), at "m:ss". */
  episode?: string
  at?: string
  /** For stills not grabbed from Jellyfin: where it's from. */
  credit?: string
  /** A short line of praise, shown beside the episode or credit. */
  caption?: string
}

/** A favourite opening or ending. Its frame lives at /images/annual/{year}/themes/{op|ed}-{n}.webp. */
export type AnnualTheme = {
  kind: "OP" | "ED"
  /** The review it's from. */
  slug: string
  song: string
  artist: string
  /** Spotify track ID. */
  track: string
  /** The frame, grabbed from the Jellyfin file like a plate. */
  episode: string
  at: string
  /** A few words from the review. */
  caption?: string
}

/** Something to watch next year. Its poster lives at /images/annual/{year}/next/{anilist}.webp. */
export type AnnualUpcoming = {
  /** AniList ID, for the poster and the link. */
  anilist: number
  title: string
  /** When it (or its next season) comes out, for the ones that aren't out yet. */
  out?: string
}

export type AnnualEdition = {
  year: number
  picks: Partial<Record<Tier, AnnualPick>>
  /** Favourite openings and endings, each kind in order. */
  themes: AnnualTheme[]
  /** What I'll watch next year. Get the posters with `bun scripts/annual/watchlist.ts {year}`. */
  watchlist: AnnualUpcoming[]
  projects: {
    slug: string
    name: string
    kind: string
    pitch: string
    href: string
    /** A screenshot or logo under /public, if there is one. */
    image?: string
    /** GitHub repos whose commits count toward this project. */
    repos: string[]
    modrinth?: string
  }[]
  /** Reviewed watches Jellyfin never saw, so hours stay honest. */
  manualWatches: { slug: string; day: DayKey; minutes: number }[]
  /** Jellyfin names that don't match a review title, mapped to review slugs. */
  jellyfinAliases: Record<string, string>
  /** Jellyfin series or movie names to treat as not watched. Their hours and episodes don't count. */
  notWatched?: string[]
  /** One still per month. Grab the Jellyfin ones with `bun scripts/annual/plates.ts {year}`. */
  plates: AnnualPlate[]
  /** Hand-copied season stats for the Valorant card. */
  valorant?: AnnualValorant
  /** Translations or romanizations for songs and artists, keyed by Spotify's name. */
  musicNames?: Record<string, string>
  /** Display names for Prism instances, keyed by folder name. */
  instanceNames?: Record<string, string>
  /** Real-life moments, each with a photo under /public. */
  irl: { day: DayKey; title: string; image: string }[]
}
