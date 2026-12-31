import { Analytics } from "@vercel/analytics/react"

// The Annual has no site chrome. Each volume brings its own art direction,
// so this layout only supplies the body and analytics.
export default function AnnualLayout({ children }: { children: React.ReactNode }) {
  return (
    <body className="annual overflow-x-hidden">
      {/* The site locks <html> scrolling for its snap scroller. The Annual scrolls normally. */}
      <style>{"html:has(body.annual) { overflow-y: auto; }"}</style>
      <Analytics />
      {children}
    </body>
  )
}
