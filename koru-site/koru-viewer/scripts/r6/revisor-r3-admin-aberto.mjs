// R6 · Revisor R3 (rodada 1): ADM-11 com tudo aberto. Abre todos os <details> e mede de novo
// altura das linhas de lista (≥ 48px), caracteres por linha (≤ 75) e níveis de subtítulo por seção.
// Uso: BASE=http://localhost:3000 node scripts/r6/revisor-r3-admin-aberto.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
const ROTAS = ["/admin", "/admin/leitoras", "/admin/leitoras/contos/amara", "/admin/conexoes", "/admin/arquivo", "/admin/arquivo/configuracoes", "/admin/arquivo/conversas", "/admin/arquivo/cadastros", "/admin/texto/contos/amara?parte=divulgar"]
const browser = await chromium.launch({ channel: "chrome" })
const out = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
  for (const rota of ROTAS) {
    const p = await ctx.newPage()
    await p.goto(BASE + rota, { waitUntil: "networkidle" })
    await p.evaluate(() => document.querySelectorAll("#admin-conteudo details").forEach((d) => (d.open = true)))
    await p.waitForTimeout(500)
    const m = await p.evaluate(() => {
      const main = document.querySelector("#admin-conteudo")
      const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== "hidden" && !el.closest(".sr-only,[hidden],[inert]") }
      // linhas: li de listas sem marcador e tr; ignora listas de texto (disc/decimal) e chips de controle
      const linhas = [...main.querySelectorAll("ul > li, ol > li, tbody tr, dl > div")].filter(vis).filter((l) => l.tagName === "TR" || l.tagName === "DIV" || getComputedStyle(l.parentElement).listStyleType === "none").filter((l) => !l.closest(".ProseMirror,[role='radiogroup'],[role='toolbar']"))
      const baixas = linhas.filter((l) => l.getBoundingClientRect().height < 47.5).map((l) => `${Math.round(l.getBoundingClientRect().height)}px: ${l.innerText.trim().replace(/\s+/g, " ").slice(0, 40)}`)
      // CPL: mede elementos-folha de texto pela largura da linha e o nº de caracteres que cabem nela
      const largos = []
      const folhas = [...main.querySelectorAll("p, li, dd, span, label, figcaption")].filter(vis).filter((e) => !e.closest(".ProseMirror,[contenteditable='true']") && ![...e.children].some((c) => getComputedStyle(c).display === "block" || getComputedStyle(c).display === "flex" || getComputedStyle(c).display === "grid"))
      for (const e of folhas) {
        const t = e.textContent.trim().replace(/\s+/g, " ")
        if (t.length < 76 || /https?:\/\//.test(t)) continue
        const range = document.createRange(); range.selectNodeContents(e)
        const porLinha = new Map()
        for (const r of range.getClientRects()) { if (r.width < 1) continue; const k = Math.round(r.top); porLinha.set(k, (porLinha.get(k) ?? 0) + r.width) }
        const n = Math.max(1, porLinha.size)
        const cpl = Math.round(t.length / n)
        if (cpl > 75) largos.push(`${cpl} car/linha (${n} linhas, ${getComputedStyle(e).fontSize}): ${t.slice(0, 50)}`)
      }
      const secoes = []
      for (const h2 of [...main.querySelectorAll("h2")].filter(vis)) {
        const sec = h2.closest("section") ?? h2.parentElement
        const tags = [...new Set([...sec.querySelectorAll("h3,h4,h5")].filter(vis).map((x) => x.tagName))]
        secoes.push(`${h2.textContent.trim().slice(0, 25)}: ${tags.join("+") || "-"}`)
      }
      return { baixas: [...new Set(baixas)].slice(0, 12), nBaixas: baixas.length, nLinhas: linhas.length, largos: [...new Set(largos)].slice(0, 10), secoes, rolH: document.documentElement.scrollWidth - document.documentElement.clientWidth }
    })
    out.push({ largura: w, rota, ...m })
    console.log(w, rota, JSON.stringify(m))
    await p.close()
  }
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(DIR, "admin-aberto.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R3 r1", out }, null, 1))
