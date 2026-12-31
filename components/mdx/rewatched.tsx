import { RotateCcw } from "lucide-react"

import { formatDaySpan } from "@/lib/utils"

type RewatchedProps = {
  /** YYYY-MM-DD */
  start: string
  /** YYYY-MM-DD, omit for a single day */
  finish?: string
  /** Which part was rewatched, e.g. "Season 1" or a movie's name */
  part?: string
}

/** Marks that what follows was written after a finished rewatch. */
export function Rewatched({ start, finish, part }: RewatchedProps) {
  const startDate = new Date(start)
  const finishDate = finish ? new Date(finish) : startDate

  return (
    <p className="not-prose my-4 flex w-fit items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-sm text-muted-foreground">
      <RotateCcw
        aria-hidden
        className="size-3.5 shrink-0 text-sky-600 dark:text-sky-300"
      />
      <span>
        <span className="font-medium text-foreground">
          Rewatched{part ? ` ${part}` : ""}
        </span>
        {" · "}
        <time dateTime={start}>{formatDaySpan(startDate, finishDate)}</time>
      </span>
    </p>
  )
}
