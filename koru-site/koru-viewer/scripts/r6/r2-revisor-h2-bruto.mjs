// R6 · Revisor R2: procura títulos com texto bruto de markdown/front-matter e itálico nas páginas da bíblia.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
for (const n of ["00","01","02","03","04","05","06","07","08"]) {
  await p.goto(`${base}/biblia/parte-${n}`, { waitUntil: "networkidle" })
  const r = await p.evaluate(() => ({
    bruto: [...document.querySelectorAll("[data-slot=leitura-corpo] h2,[data-slot=leitura-corpo] h3,[data-slot=leitura-corpo] p")].map((e) => e.textContent.trim()).filter((t) => /^(title|description|order|slug)\s*:|^---|^#{1,6}\s|\*\*/.test(t)).slice(0, 4),
    italico: [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).fontStyle === "italic" && e.textContent.trim()).map((e) => e.tagName + ":" + e.textContent.trim().slice(0, 30)).slice(0, 3),
    h2: [...document.querySelectorAll("[data-slot=leitura-corpo] h2")].map((e) => e.textContent.trim().slice(0, 50)).slice(0, 3),
  }))
  console.log(n, JSON.stringify(r))
}
await b.close()
