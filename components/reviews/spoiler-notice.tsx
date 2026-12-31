import { OctagonAlert } from "lucide-react"

import type { REVIEW_SPOILERS } from "@/lib/review-taxonomy"

// Shown above the review body when it gives away endings, twists or deaths.
export function SpoilerNotice({
  spoilers,
}: {
  spoilers: (typeof REVIEW_SPOILERS)[number]
}) {
  if (spoilers !== "major") return null

  return (
    <aside
      role="note"
      className="not-prose mb-10 flex gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm leading-6 text-red-800 sm:p-5 dark:text-red-200"
    >
      <OctagonAlert
        aria-hidden
        className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400"
      />
      <p>
        <span className="font-semibold">Major spoilers ahead.</span> This review
        talks about the ending, twists, or who ends up with whom. Watch or read
        it first if you care about going in blind.
      </p>
    </aside>
  )
}
