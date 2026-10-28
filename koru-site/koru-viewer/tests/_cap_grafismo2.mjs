import { chromium } from "playwright"
const out = "../ux/evidencias/grafismo"
const b = await chromium.launch()
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.goto("http://localhost:3205/", { waitUntil: "networkidle" }); await p.waitForTimeout(1200)
  const card = p.locator('[data-slot="grafismo"]').first()
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(800)
  await p.screenshot({ path: `${out}/home-cards-${w}.png` })
  await p.goto("http://localhost:3205/contos/amara", { waitUntil: "networkidle" }); await p.waitForTimeout(1200)
  await p.screenshot({ path: `${out}/conto-abertura-${w}.png` })
  const play = p.getByRole("button", { name: /ouvir|reproduzir|play/i }).first()
  if (await play.count()) { await play.click().catch(() => {}); await p.waitForTimeout(1500) }
  const mp = p.locator('[data-slot="mini-player"]').first()
  console.log(w, "mini-player", await mp.count())
  await p.screenshot({ path: `${out}/mini-player-${w}.png` })
  await p.close()
}
await b.close()
