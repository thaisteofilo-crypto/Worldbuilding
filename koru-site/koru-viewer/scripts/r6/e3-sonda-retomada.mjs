// R6 E3: confere a troca primária→secundária do passo 1 com leitura salva.
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.addInitScript(() => localStorage.setItem("koru:progresso:contos/amara", JSON.stringify({ slug: "contos/amara", paragrafo: "p-40", pct: 0.42 })))
await p.goto((process.env.BASE ?? "http://localhost:3000") + "/", { waitUntil: "networkidle" })
console.log(await p.evaluate(() => {
  const h = document.querySelector("[data-home-hero]")
  const a = document.querySelector("[data-passo=biblia] a[data-acao=ler]")
  return { retomada: h.hasAttribute("data-retomada"), bg: getComputedStyle(a).backgroundColor, cls: a.className }
}))
await b.close()
