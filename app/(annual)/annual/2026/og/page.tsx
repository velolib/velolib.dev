import type { Metadata } from "next"

import { Cover } from "@/components/annual/2026/cover"

// The cover at 1200×630, for link previews. The export script captures it to
// public/images/annual/2026/og.jpg. Not for people or crawlers.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function Vol2026ShareImage() {
  return (
    <div className="og-frame">
      <Cover />
    </div>
  )
}
