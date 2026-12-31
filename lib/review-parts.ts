import type { REVIEW_PART_KINDS, REVIEW_STATUSES } from "./review-taxonomy"

export type ReviewPart = {
  kind: (typeof REVIEW_PART_KINDS)[number]
  number?: number
  name?: string
  startDate?: Date
  finishDate?: Date
  status?: (typeof REVIEW_STATUSES)[number]
  approximate: boolean
}

/** "Season 2", "Movie", "OVA". */
export function getPartKindLabel(part: Pick<ReviewPart, "kind" | "number">) {
  return part.number ? `${part.kind} ${part.number}` : part.kind
}

/**
 * Review-level dates come from the parts when there are any, so the two
 * can't disagree. Reviews without parts keep their own dates.
 */
export function resolveReviewDates(
  review: { startDate?: Date; finishDate?: Date; parts: ReviewPart[] },
  file: string
): { startDate: Date; finishDate: Date } {
  const { parts } = review

  for (const part of parts) {
    if (part.startDate && part.finishDate && part.finishDate < part.startDate) {
      throw new Error(
        `${file}: "${getPartKindLabel(part)}" finishes before it starts`
      )
    }
  }

  if (parts.length === 0) {
    if (!review.startDate || !review.finishDate) {
      throw new Error(`${file}: needs startDate and finishDate, or parts`)
    }
    return { startDate: review.startDate, finishDate: review.finishDate }
  }

  if (review.startDate || review.finishDate) {
    throw new Error(
      `${file}: remove startDate/finishDate, they are derived from parts`
    )
  }

  const starts = parts.map((p) => p.startDate ?? p.finishDate).filter(isDate)
  const finishes = parts.map((p) => p.finishDate ?? p.startDate).filter(isDate)

  if (starts.length === 0) {
    throw new Error(`${file}: at least one part needs a date`)
  }

  return {
    startDate: new Date(Math.min(...starts.map(Number))),
    finishDate: new Date(Math.max(...finishes.map(Number))),
  }
}

function isDate(value: Date | undefined): value is Date {
  return value instanceof Date
}
