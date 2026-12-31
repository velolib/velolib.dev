import {
  createDefaultImport,
  defineCollection,
  defineConfig,
} from "@content-collections/core"
import { readFile } from "node:fs/promises"
import path from "node:path"
import GithubSlugger from "github-slugger"
import type { MDXContent } from "mdx/types"
import { z } from "zod"

import {
  REVIEW_ENJOYMENTS,
  REVIEW_FORMATS,
  REVIEW_GENRES,
  REVIEW_IMPACTS,
  REVIEW_MEDIUMS,
  REVIEW_PART_KINDS,
  REVIEW_QUALITIES,
  REVIEW_SPOILERS,
  REVIEW_STATUSES,
} from "./lib/review-taxonomy"
import { resolveReviewDates } from "./lib/review-parts"

// Keystatic writes empty optional fields as null or "".
const blankToUndefined = (value: unknown) =>
  value == null || value === "" ? undefined : value

const optionalDate = z.preprocess(blankToUndefined, z.coerce.date().optional())

const reviewPart = z.object({
  kind: z.enum(REVIEW_PART_KINDS),
  number: z.preprocess(
    blankToUndefined,
    z.number().int().positive().optional()
  ),
  name: z.preprocess(blankToUndefined, z.string().optional()),
  startDate: optionalDate,
  finishDate: optionalDate,
  status: z.preprocess(blankToUndefined, z.enum(REVIEW_STATUSES).optional()),
  approximate: z.preprocess(blankToUndefined, z.boolean().default(false)),
})

type TocEntry = {
  level: number
  text: string
  slug: string
}

const headingRegex = /^(#{1,6})\s+(.+)$/gm
const frontmatterRegex = /^---[\s\S]*?---/
const WORDS_PER_MINUTE = 200

function getReadingTime(source: string) {
  const words = source
    .replace(frontmatterRegex, "")
    .split(/\s+/)
    .filter(Boolean)
  return Math.max(1, Math.ceil(words.length / WORDS_PER_MINUTE))
}

function extractToc(source: string): TocEntry[] {
  const slugger = new GithubSlugger()
  const toc: TocEntry[] = []
  let match: RegExpExecArray | null

  while ((match = headingRegex.exec(source)) !== null) {
    const level = match[1].length

    if (level >= 2 && level <= 3) {
      toc.push({
        level,
        text: match[2].trim(),
        slug: slugger.slug(match[2]),
      })
    } else if (level == 1) {
      throw new Error(
        `Heading level 1 is not allowed in content files. Found heading: "${match[0]}"`
      )
    }
  }

  return toc
}

async function readCollectionSource(
  collectionName: "posts" | "reviews",
  filePath: string
) {
  const absolutePath = path.join(
    process.cwd(),
    "content",
    collectionName,
    filePath
  )

  return readFile(absolutePath, "utf8")
}

const posts = defineCollection({
  name: "posts",
  directory: "content/posts",
  include: "**/*.mdx",
  parser: "frontmatter-only",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    coverImage: z.string(),
    coverImageAlt: z.string(),
    pubDate: z.string().transform((str) => new Date(str)),
  }),
  transform: async ({ _meta, ...post }) => {
    const [source, mdxContent] = await Promise.all([
      readCollectionSource("posts", _meta.filePath),
      Promise.resolve(
        createDefaultImport<MDXContent>(`@/content/posts/${_meta.filePath}`)
      ),
    ])

    return {
      ...post,
      slug: _meta.filePath.replace(/\.(md|mdx)$/i, ""),
      mdxContent,
      toc: extractToc(source),
      readingTime: getReadingTime(source),
    }
  },
})

const reviews = defineCollection({
  name: "reviews",
  directory: "content/reviews",
  include: "**/*.mdx",
  parser: "frontmatter-only",
  schema: z.object({
    title: z.string(),
    startDate: optionalDate,
    finishDate: optionalDate,
    parts: z.preprocess(blankToUndefined, z.array(reviewPart).default([])),
    aka: z.preprocess(
      (value) => (value == null ? [] : value),
      z.array(z.string()).default([])
    ),
    // Optional so an unrated draft is skipped in transform instead of
    // failing the whole build (which takes down every route, Keystatic too).
    shortReview: z.preprocess(blankToUndefined, z.string().optional()),
    poster: z.string(),
    backdrop: z.string(),
    overallRating: z.preprocess(
      blankToUndefined,
      z.number().min(0).max(10).optional()
    ),
    quality: z.preprocess(blankToUndefined, z.enum(REVIEW_QUALITIES).optional()),
    enjoyment: z.preprocess(
      blankToUndefined,
      z.enum(REVIEW_ENJOYMENTS).optional()
    ),
    impact: z.preprocess(blankToUndefined, z.enum(REVIEW_IMPACTS).optional()),
    spoilers: z.enum(REVIEW_SPOILERS),
    status: z.enum(REVIEW_STATUSES),
    medium: z.enum(REVIEW_MEDIUMS),
    formats: z.array(z.enum(REVIEW_FORMATS)).min(1),
    genres: z.array(z.enum(REVIEW_GENRES)).min(1).max(3),
  }),
  transform: async ({ _meta, ...draft }, { skip }) => {
    const { shortReview, overallRating, quality, enjoyment, impact } = draft
    if (
      shortReview === undefined ||
      overallRating === undefined ||
      quality === undefined ||
      enjoyment === undefined ||
      impact === undefined
    ) {
      return skip("unrated draft")
    }
    const review = {
      ...draft,
      shortReview,
      overallRating,
      quality,
      enjoyment,
      impact,
    }

    const [source, mdxContent] = await Promise.all([
      readCollectionSource("reviews", _meta.filePath),
      Promise.resolve(
        createDefaultImport<MDXContent>(`@/content/reviews/${_meta.filePath}`)
      ),
    ])

    const slug = _meta.filePath.replace(/\.(md|mdx)$/i, "")

    return {
      ...review,
      ...resolveReviewDates(review, _meta.filePath),
      slug,
      mdxContent,
      toc: extractToc(source),
    }
  },
})

export default defineConfig({
  content: [posts, reviews],
})
