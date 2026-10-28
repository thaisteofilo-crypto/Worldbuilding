import { chromium } from "playwright"
const [url, w, out] = process.argv.slice(2)
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 } })
await p.goto(url, { waitUntil: "networkidle" }); await p.waitForTimeout(1200)
const card = p.locator('[data-slot="grafismo"]').first()
await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(800)
await p.screenshot({ path: out }); await b.close()
