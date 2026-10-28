import { chromium } from "@playwright/test"
const b = await chromium.launch()
const url = process.argv[2] || "/"
const out = {}
for (const [w,h] of [[1920,1080],[390,844],[320,568],[1440,900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto("http://localhost:3200" + url, { waitUntil: "load", timeout: 240000 }); await p.waitForTimeout(2500)
  const r = await p.evaluate(() => {
    const vh = innerHeight
    const pretas = [...document.querySelectorAll("button, a[role=button], [data-slot=button], a")].filter(b => {
      const cs = getComputedStyle(b), r = b.getBoundingClientRect()
      return r.width>0 && !b.closest("[inert],[aria-hidden=true]") && cs.backgroundColor==="rgb(0, 0, 0)" && r.top<vh && r.bottom>0
    }).map(b => (b.textContent||"").trim().slice(0,30)+"|"+getComputedStyle(b).borderTopLeftRadius+"|"+Math.round(b.getBoundingClientRect().top))
    const foc = [...document.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")].filter(e => {
      const r=e.getBoundingClientRect(); return r.width>0 && e.tabIndex>=0 && !e.disabled && !e.closest("[inert]") && getComputedStyle(e).visibility!=="hidden"
    })
    const porSecao = {}
    for (const e of foc) { const c = e.closest("header,footer,section,nav,aside"); const s = c?.getAttribute("aria-labelledby") || c?.getAttribute("aria-label") || c?.tagName || "?"; porSecao[s]=(porSecao[s]||0)+1 }
    return { pretas, focaveis: foc.length, porSecao }
  })
  console.log(w, JSON.stringify(r)); out[w+"x"+h] = r
  await p.close()
}
import fs from "node:fs"; fs.mkdirSync("../ux/evidencias/HOME-02",{recursive:true}); fs.writeFileSync("../ux/evidencias/HOME-02/ciclo1-visual-focaveis-e-pretas.json", JSON.stringify(out,null,2))
await b.close()
