import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { SLIDES } from "@/components/annual/2026/sections"

// One Instagram slide per entry in SLIDES, at 540×675 CSS px. The export script
// captures it at DPR 2, which gives 1080×1350. Not for people or crawlers.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export function generateStaticParams() {
  return SLIDES.map((_, i) => ({ slide: String(i + 1) }))
}

export default async function Vol2026Slide({ params }: { params: Promise<{ slide: string }> }) {
  const { slide } = await params
  const section = SLIDES[Number(slide) - 1]
  if (!section) notFound()

  return (
    <div className="ig-frame">
      <section.Component />
    </div>
  )
}
