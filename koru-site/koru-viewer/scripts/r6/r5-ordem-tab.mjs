// R6 revisor R5 (BP-01): posição, na ordem de Tab, de um alvo (texto do nome ou href). Uso: node scripts/r6/r5-ordem-tab.mjs <url> <largura> <regex>
import { chromium } from "playwright"
const [url, largura, padrao] = process.argv.slice(2)
const re = new RegExp(padrao)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: Number(largura), height: 900 } })
await p.goto(url, { waitUntil: "networkidle", timeout: 60000 })
await p.waitForTimeout(1500)
const total = await p.evaluate((src) => {
  const re = new RegExp(src)
  const f = [...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((e) => !e.closest("[inert]") && e.getClientRects().length && !e.disabled)
  const achados = f.map((e, i) => ({ i, tag: e.tagName, nome: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40), href: e.getAttribute("href") || "" })).filter((x) => re.test(x.nome) || re.test(x.href))
  const glossario = f.filter((e) => getComputedStyle(e).cursor === "help").length
  return { focaveis: f.length, glossario, achados: achados.slice(0, 6) }
}, padrao)
console.log(JSON.stringify(total))
await b.close()
