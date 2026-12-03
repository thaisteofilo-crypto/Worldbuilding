// R6 · Revisor R3 (rodada 1): ADM-14 — texto inteiro de Conexões com todos os canais abertos + termos técnicos.
// Uso: BASE=http://localhost:3000 node scripts/r6/revisor-r3-conexoes-texto.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
const TERMOS = /\b(API|token|webhook|RSS|feed|utm\w*|UTM|OAuth|endpoint|servidor|aplicativo|chave de acesso|link marcado|story|bio|post|Criador|Comercial|Meta|Buttondown|Kit|Threads|X|1080|px|PNG|JPEG|Open Graph|prévia)\b/gi
const b = await chromium.launch({ channel: "chrome" })
const res = {}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage()
  await p.goto(BASE + "/admin/conexoes", { waitUntil: "networkidle" })
  await p.evaluate(() => document.querySelectorAll("#admin-conteudo details").forEach((d) => (d.open = true)))
  await p.waitForTimeout(500)
  await p.screenshot({ path: path.join(DIR, `conexoes-aberto-${w}.png`), fullPage: true })
  const texto = await p.evaluate(() => document.querySelector("#admin-conteudo").innerText)
  const termos = {}
  for (const m of texto.matchAll(TERMOS)) termos[m[0].toLowerCase()] = (termos[m[0].toLowerCase()] ?? 0) + 1
  const estados = await p.$$eval("[data-estado]", (els) => els.map((e) => e.closest("li").querySelector("summary span span")?.textContent + ": " + e.textContent))
  res[w] = { estados, termos, altura: await p.evaluate(() => document.documentElement.scrollHeight) }
  if (w === 1440) fs.writeFileSync(path.join(DIR, "conexoes-texto.txt"), texto)
}
await b.close()
fs.writeFileSync(path.join(DIR, "conexoes-termos.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R3 r1", res }, null, 1))
console.log(JSON.stringify(res, null, 1))
