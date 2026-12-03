// R6 · E5 (ADM-13, ADM-14, HIE-03, HEU-11): captura o primeiro viewport (e a página inteira) de Leitoras e Conexões
// em 390×844 e 1440×900, com status, erros de console, rolagem horizontal e checagens de hierarquia.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e5-capturas.mjs [pasta-de-saida]
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const saida = process.argv[2] ?? path.resolve("..", "ux", "evidencias", "R6", "ADM-13", "capturas")
fs.mkdirSync(saida, { recursive: true })

const rotas = [
  ["leitoras-7d", "/admin/leitoras"],
  ["leitoras-30d", "/admin/leitoras?periodo=30d"],
  ["leitoras-hoje-vazio", "/admin/leitoras?periodo=hoje"],
  ["leitoras-erro", "/admin/leitoras?simular=erro"],
  ["leitoras-obra-temiku", "/admin/leitoras/contos/temiku"],
  ["conexoes", "/admin/conexoes"],
  ["conexoes-amara", "/admin/conexoes?obra=contos/amara"],
]

const b = await chromium.launch({ channel: "chrome" })
const relatorio = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["clipboard-read", "clipboard-write"] })
  const p = await ctx.newPage()
  for (const [nome, url] of rotas) {
    const erros = []
    const onConsole = (m) => m.type() === "error" && erros.push(m.text().slice(0, 200))
    p.on("console", onConsole)
    const r = await p.goto(base + url, { waitUntil: "networkidle", timeout: 60000 })
    await p.waitForTimeout(600)
    const medidas = await p.evaluate(() => {
      const vh = innerHeight
      const visivel = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { topo: Math.round(r.top), base: Math.round(r.bottom), noPrimeiroViewport: r.top >= 0 && r.bottom <= vh }
      }
      const lider = document.querySelector("[data-lider]")
      return {
        rolagemHorizontal: document.documentElement.scrollWidth > innerWidth,
        h1: document.querySelector("main h1")?.textContent?.trim() ?? null,
        h1Pos: visivel(document.querySelector("main h1")),
        lider: lider ? { texto: lider.textContent.replace(/\s+/g, " ").trim().slice(0, 90), ...visivel(lider) } : null,
        primeiraLinhaObra: visivel(document.querySelector("[data-slot=linha-obra]")),
        taxas: visivel(document.querySelector("[data-slot=taxas] dl")),
        aviso: visivel(document.querySelector("[data-slot=aviso-sem-conta]")),
        canais: [...document.querySelectorAll("[data-slot=canais] li summary")].map((s) => ({
          texto: s.textContent.replace(/\s+/g, " ").trim().slice(0, 80),
          ...visivel(s),
        })),
        estados: document.querySelector("[data-slot=sem-leitoras]") ? "vazio" : document.querySelector("[role=alert]") ? "erro" : "dados",
        copiarPeca: visivel([...document.querySelectorAll("button")].find((x) => /Copiar peça/.test(x.textContent))),
        alturaPagina: document.documentElement.scrollHeight,
      }
    })
    const arq = `${nome}-${w}`
    await p.screenshot({ path: path.join(saida, `${arq}-viewport.png`) })
    await p.screenshot({ path: path.join(saida, `${arq}-inteira.png`), fullPage: true })
    p.off("console", onConsole)
    relatorio.push({ rota: url, largura: w, status: r?.status(), errosConsole: erros, ...medidas })
  }
  await ctx.close()
}
await b.close()
fs.writeFileSync(path.join(saida, "relatorio.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6", relatorio }, null, 2))
for (const r of relatorio)
  console.log(
    `${r.largura} ${r.status} ${r.rota} hscroll=${r.rolagemHorizontal} estado=${r.estados} lider=${r.lider ? `${r.lider.texto} @${r.lider.topo}-${r.lider.base} vis=${r.lider.noPrimeiroViewport}` : "-"} copiar=${r.copiarPeca ? r.copiarPeca.topo : "-"} canaisVis=${r.canais.filter((c) => c.noPrimeiroViewport).length}/${r.canais.length} console=${r.errosConsole.length}`
  )
