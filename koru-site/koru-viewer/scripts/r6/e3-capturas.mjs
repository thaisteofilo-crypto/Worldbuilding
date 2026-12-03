// R6 E3: capturas das telas de home/nav/perguntas/entrar/estados a 390 e 1440 (viewport inicial e página inteira).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=<pasta> node scripts/r6/e3-capturas.mjs [/,/entrar]
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "capturas"
const rotas = (process.argv[2] ?? "/,/perguntas-ao-mundo,/entrar,/rota-que-nao-existe,/manutencao").split(",")
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 200)))
  for (const r of rotas) {
    const resp = await p.goto(base + r, { waitUntil: "networkidle", timeout: 60000 }).catch(() => null)
    await p.waitForTimeout(600)
    const nome = (r === "/" ? "home" : r.replace(/[/?=]/g, "_").replace(/^_/, "")) + "-" + w
    await p.screenshot({ path: path.join(out, nome + "-topo.png") })
    await p.screenshot({ path: path.join(out, nome + "-inteira.png"), fullPage: true })
    console.log(w, r, resp?.status(), erros.splice(0).join(" | "))
  }
  await ctx.close()
}
await b.close()
