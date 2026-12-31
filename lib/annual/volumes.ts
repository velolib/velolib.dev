import { edition as vol2026 } from "@/content/annual/2026"

/** Every published volume, newest first. Add a line here for each new year. */
export const VOLUMES = [vol2026].map((edition) => ({
  year: edition.year,
  href: `/annual/${edition.year}`,
}))
