// Captures a volume's Instagram carousel as 1080×1350 PNGs, and its cover as the
// 1200×630 link preview (public/images/annual/<year>/og.jpg, which is committed).
//
//   node --experimental-strip-types scripts/annual/export-ig.ts 2026 [base-url]
//
// Node, not Bun: Playwright hangs launching a browser under Bun on Windows.
//
// Start the site first (`bun dev`, or `bun run build && bun start`). Each slide
// lives at /annual/<year>/ig/<n> and renders at 540×675 CSS px, so DPR 2 gives
// 1080×1350. It uses the Edge or Chrome already installed, so no browser download.

import { mkdirSync } from "node:fs"
import path from "node:path"
import { chromium, type Browser } from "playwright"

const year = Number(process.argv[2])
if (!Number.isInteger(year)) throw new Error("usage: export-ig.ts <year> [base-url]")
const base = process.argv[3] ?? "http://localhost:3000"
const outDir = path.join(process.cwd(), "exports", "annual", String(year))
mkdirSync(outDir, { recursive: true })

async function launch(): Promise<Browser> {
  for (const channel of ["msedge", "chrome"]) {
    try {
      return await chromium.launch({ channel })
    } catch {}
  }
  return chromium.launch()
}

const browser = await launch()
const page = await browser.newPage({ viewport: { width: 540, height: 675 }, deviceScaleFactor: 2 })

for (let n = 1; ; n++) {
  const response = await page.goto(`${base}/annual/${year}/ig/${n}`, { waitUntil: "networkidle" })
  if (!response || response.status() === 404) break
  // Hide the dev-mode Next.js badge when exporting from `bun dev`.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" })
  await page.evaluate(() => document.fonts.ready)
  const file = path.join(outDir, `slide-${String(n).padStart(2, "0")}.png`)
  await page.locator(".ig-frame").screenshot({ path: file, animations: "disabled" })
  console.log(file)
}

const share = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await share.goto(`${base}/annual/${year}/og`, { waitUntil: "networkidle" })
await share.addStyleTag({ content: "nextjs-portal { display: none !important; }" })
await share.evaluate(() => document.fonts.ready)
const shareFile = path.join(process.cwd(), "public", "images", "annual", String(year), "og.jpg")
await share.locator(".og-frame").screenshot({ path: shareFile, type: "jpeg", quality: 88, animations: "disabled" })
console.log(shareFile)

await browser.close()
