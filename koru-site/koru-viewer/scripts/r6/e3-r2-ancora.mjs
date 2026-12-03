// R6 · E3 rodada 2: a porta "Contos" (/#contos) leva ao passo "Contos" da home (390 e 1440), por menu e por URL direta.
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 } })
  await p.goto(BASE + "/personagens/amara", { waitUntil: "networkidle" })
  if (w === 390) {
    await p.getByRole("button", { name: "Menu" }).click()
    await p.getByRole("dialog").getByRole("link", { name: "Contos" }).click()
  } else {
    await p.locator("[data-slot=site-header] nav").getByRole("link", { name: "Contos" }).click()
  }
  await p.waitForURL("**/#contos")
  await p.waitForTimeout(1200)
  const r = await p.evaluate(() => { const e = document.getElementById("contos"); const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, scrollY: Math.round(scrollY) } })
  console.log(w, "via navegação:", r)
  await p.screenshot({ path: `../ux/evidencias/R6/E3/r2/porta-contos-${w}.png` })
  await p.goto(BASE + "/#contos", { waitUntil: "networkidle" })
  await p.waitForTimeout(1200)
  console.log(w, "URL direta:", await p.evaluate(() => { const r = document.getElementById("contos").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), scrollY: Math.round(scrollY) } }))
  await p.close()
}
await b.close()
