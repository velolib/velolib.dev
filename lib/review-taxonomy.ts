export const REVIEW_MEDIUMS = [
  "Live Action",
  "Anime",
  "Animation",
  "Donghua",
  "Book",
  "Manga",
  "Light Novel",
] as const

export const REVIEW_FORMATS = [
  "Series",
  "Movie",
  "Novel",
  "Light Novel",
  "Comic",
  "Webtoon",
  "Anthology",
  "Short Story",
] as const

export const REVIEW_GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Romance",
  "Sci-Fi",
  "Fantasy",
  "Horror",
  "Mystery",
  "Slice of Life",
] as const

export const REVIEW_STATUSES = [
  "Finished",
  "Watching",
  "Dropped",
  "Waiting",
  "Canceled",
] as const

// One watched piece of a review, e.g. a season or a movie between seasons.
export const REVIEW_PART_KINDS = ["Season", "Movie", "OVA", "Special"] as const

export const REVIEW_QUALITIES = [
  "Gem-Gem",
  "Gem-Mid",
  "Gem-Slop",
  "Mid-Gem",
  "Mid-Mid",
  "Mid-Slop",
  "Slop-Gem",
  "Slop-Mid",
  "Slop-Slop",
] as const

export const REVIEW_ENJOYMENTS = [
  "Loved it",
  "Liked it",
  "Mixed",
  "Meh",
  "Didn't like it",
  "Hated it",
] as const

export const REVIEW_IMPACTS = [
  "Lingering",
  "Memorable",
  "Fleeting",
  "Forgettable",
] as const

// How much of the plot a review gives away. "minor" covers mid-story events and
// character arcs; "major" covers endings, twists, deaths and who ends up with whom.
export const REVIEW_SPOILERS = ["none", "minor", "major"] as const

export const REVIEW_SPOILER_LABELS = {
  none: "No spoilers",
  minor: "Minor spoilers",
  major: "Major spoilers",
} satisfies Record<(typeof REVIEW_SPOILERS)[number], string>

// Facet keys match the ReviewBadge types, so filters reuse their icons and tones.
export const REVIEW_FILTER_SECTIONS = [
  {
    label: "Media",
    facets: [
      { key: "medium", label: "Medium", options: REVIEW_MEDIUMS },
      { key: "format", label: "Format", options: REVIEW_FORMATS },
      { key: "genre", label: "Genre", options: REVIEW_GENRES },
      { key: "status", label: "Status", options: REVIEW_STATUSES },
      { key: "spoilers", label: "Spoilers", options: REVIEW_SPOILERS },
    ],
  },
  {
    label: "Verdict",
    facets: [
      { key: "quality", label: "Quality", options: REVIEW_QUALITIES },
      { key: "enjoyment", label: "Enjoyment", options: REVIEW_ENJOYMENTS },
      { key: "impact", label: "Impact", options: REVIEW_IMPACTS },
    ],
  },
] as const

export type ReviewFacetKey =
  (typeof REVIEW_FILTER_SECTIONS)[number]["facets"][number]["key"]
