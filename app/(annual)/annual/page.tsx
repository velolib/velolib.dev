import Link from "next/link"
import type { Metadata } from "next"

import { VOLUMES } from "@/lib/annual/volumes"
import { buildPageMetadata } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: "velolib Annual",
  description: "velo's yearly recap.",
  pathname: "/annual",
  // The newest volume's cover.
  image: `/images/annual/${VOLUMES[0].year}/og.jpg`,
  imageAlt: `The cover of velolib Annual, Vol. ${VOLUMES[0].year}`,
})

// The series index belongs to the shared system, so it uses the site's own styling.
export default function AnnualIndexPage() {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-10 px-4 py-16 sm:px-6">
      <header className="flex flex-col gap-3">
        <Link href="/" className="text-muted-foreground text-sm hover:underline">
          ← velolib.dev
        </Link>
        <h1 className="heading-trim font-serif text-4xl font-bold sm:text-5xl">
          velolib <span className="text-brand">Annual</span>
        </h1>
        <p className="text-muted-foreground">
          A recap every year of what I watched, wrote, made and listened to.
        </p>
      </header>

      <ol className="flex flex-col border-t">
        {VOLUMES.map((volume) => (
          <li key={volume.year} className="border-b">
            <Link
              href={volume.href}
              className="block py-5 hover:underline"
            >
              <span className="font-serif text-2xl font-bold">Vol. {volume.year}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  )
}
