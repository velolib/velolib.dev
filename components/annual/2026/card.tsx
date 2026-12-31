import { cn } from "@/lib/utils"
import { pageOf, TOC } from "./toc"

export type CardProps = {
  id: string
  className?: string
  children: React.ReactNode
}

/** One catalog card. Every Vol. 2026 section and IG slide is one. Its label and page come from the TOC. */
export function Card({ id, className, children }: CardProps) {
  const { number, name } = TOC.find((entry) => entry.id === id)!
  return (
    <div className="card-frame" id={id}>
      <article className={cn("card", className)} aria-labelledby={`${id}-title`}>
        {number && (
          <span className="card-mark" aria-hidden>
            {number}
          </span>
        )}
        <header className="card-head">
          <span>
            {number && <b>{number} · </b>}
            {name}
          </span>
          <span>
            <span className="card-head-series">velolib Annual · </span>Vol. 2026 · <b>p. {pageOf(id)}</b>
          </span>
        </header>
        <div className="card-body">{children}</div>
      </article>
    </div>
  )
}
