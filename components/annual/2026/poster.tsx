import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { posterOf } from "./data"

/** A review's poster, linking to the review. `size` is the largest rendered width in CSS px (widest card), for srcset; the browser multiplies it by DPR. */
export function Poster({
  slug,
  title,
  size = 120,
  className,
  decorative = false,
}: {
  slug: string
  title: string
  size?: number
  className?: string
  /** True when the title is already written next to the poster. */
  decorative?: boolean
}) {
  return (
    <Link href={`/reviews/${slug}`} className={cn("poster", className)} title={title}>
      <Image src={posterOf(slug)} alt={decorative ? "" : `${title} poster`} width={340} height={500} sizes={`${size}px`} />
    </Link>
  )
}
