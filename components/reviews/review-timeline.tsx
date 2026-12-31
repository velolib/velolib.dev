import ReviewBadge from "@/components/reviews/review-badge"
import { getPartKindLabel, type ReviewPart } from "@/lib/review-parts"
import { cn, formatDaySpan } from "@/lib/utils"

const MONTH_FORMAT = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
})

function formatSpan(start: Date, finish: Date, approximate: boolean) {
  if (!approximate) return formatDaySpan(start, finish)
  return `~${MONTH_FORMAT.formatRange(start, finish)}`
}

function formatPartDates({ startDate, finishDate, approximate }: ReviewPart) {
  if (startDate && finishDate) {
    return formatSpan(startDate, finishDate, approximate)
  }
  if (startDate) return `Since ${formatSpan(startDate, startDate, approximate)}`
  if (finishDate) return formatSpan(finishDate, finishDate, approximate)
  return "Not watched yet"
}

const MARKER_CLASSES = {
  done: "bg-sky-600 dark:bg-sky-300",
  ongoing: "border-2 border-sky-600 bg-background dark:border-sky-300",
  upcoming: "border-2 border-dashed border-muted-foreground/50 bg-background",
  stopped: "bg-muted-foreground/40",
}

function getPartState(part: ReviewPart): keyof typeof MARKER_CLASSES {
  if (part.status === "Dropped" || part.status === "Canceled") return "stopped"
  if (!part.startDate && !part.finishDate) return "upcoming"
  if (part.status === "Watching" || part.status === "Waiting") return "ongoing"
  return "done"
}

const LABEL =
  "text-xs font-medium tracking-[0.28em] text-muted-foreground uppercase"

export function ReviewTimeline({ parts }: { parts: ReviewPart[] }) {
  return (
    <section
      aria-label="Watch timeline"
      className="rounded-3xl border bg-card/60 p-6 backdrop-blur-sm md:p-8"
    >
      <p className={LABEL}>Timeline</p>
      <ol className="mt-5 grid gap-5 md:auto-cols-fr md:grid-flow-col md:gap-4">
        {parts.map((part, idx) => {
          const isLast = idx === parts.length - 1

          return (
            <li
              key={`${part.kind}-${part.number ?? ""}-${part.name ?? idx}`}
              className="relative min-w-0 pl-7 md:pt-7 md:pl-0"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-1 left-0 size-3 rounded-full md:top-0",
                  MARKER_CLASSES[getPartState(part)]
                )}
              />
              {!isLast && (
                <span
                  aria-hidden
                  className="absolute top-5 -bottom-5 left-[5px] w-px bg-border md:top-[5px] md:-right-2 md:bottom-auto md:left-5 md:h-px md:w-auto"
                />
              )}

              <p className={LABEL}>{getPartKindLabel(part)}</p>
              {part.name && (
                <p className="mt-1 font-serif text-base font-semibold text-balance">
                  {part.name}
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                {formatPartDates(part)}
              </p>
              {part.status && part.status !== "Finished" && (
                <ReviewBadge
                  type="status"
                  value={part.status}
                  className="mt-2"
                />
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
