import { Courier_Prime, Noto_Sans_JP } from "next/font/google"

import "@/components/annual/2026/vol2026.css"

// Vol. 2026's own typewriter face. Merriweather and Inter come from the site.
const courier = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-courier",
})

// Song and artist names. Without it, kanji and kana fall back to different system fonts.
// The browser only downloads the ranges a page uses, so there's nothing to preload.
const japanese = Noto_Sans_JP({
  preload: false,
  adjustFontFallback: false,
  variable: "--font-japanese",
})

export default function Vol2026Layout({ children }: { children: React.ReactNode }) {
  return <div className={`vol-2026 ${courier.variable} ${japanese.variable}`}>{children}</div>
}
