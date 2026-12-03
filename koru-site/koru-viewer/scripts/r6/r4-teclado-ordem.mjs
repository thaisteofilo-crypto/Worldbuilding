// R6 revisor R4 (A11Y-12): percorre a página só com Tab e mede, em cada parada:
// foco visível (outline/box-shadow), foco encoberto por elemento fixo/sticky (cabeçalho, barra flutuante, botão do chat),
// e ordem de foco x ordem visual (saltos para cima dentro do mesmo fluxo).
// Uso: BASE=http://localhost:3000 node scripts/r6/r4-teclado-ordem.mjs /,/livro/01 [maxTabs]
import { chromium } from "playwright"
import { writeFileSync } from "node:fs"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = (process.argv[2] ?? "/").split(",")
const max = Number(process.argv[3] ?? 60)
const b = await chromium.launch({ channel: "chrome" })
const res = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  for (const r of rotas) {
    const p = await b.newPage({ viewport: { width: w, height: h } })
    await p.goto(base + r, { waitUntil: "load", timeout: 240000 })
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
    await p.waitForTimeout(600)
    const paradas = []
    for (let i = 0; i < max; i++) {
      await p.keyboard.press("Tab")
      await p.waitForTimeout(60)
      const s = await p.evaluate(() => {
        const e = document.activeElement
        if (!e || e === document.body) return null
        if (e.closest("nextjs-portal")) return { dev: true }
        const cs = getComputedStyle(e)
        const visivel = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none"
        const r = e.getBoundingClientRect()
        const fixos = [...document.querySelectorAll("body *")].filter((x) => { const c = getComputedStyle(x); return (c.position === "fixed" || c.position === "sticky") && x.getBoundingClientRect().height > 0 && x.getBoundingClientRect().height < innerHeight * 0.6 && !x.contains(e) && !e.contains(x) && !x.closest("nextjs-portal") && c.visibility !== "hidden" && Number(c.opacity) > 0 && c.pointerEvents !== "none" })
        let encoberto = 0, por = ""
        for (const f of fixos) {
          const fr = f.getBoundingClientRect()
          const ix = Math.max(0, Math.min(r.right, fr.right) - Math.max(r.left, fr.left)), iy = Math.max(0, Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top))
          const frac = (ix * iy) / Math.max(1, r.width * r.height)
          if (frac > encoberto) { encoberto = frac; por = f.tagName + "." + String(f.className).slice(0, 40) }
        }
        const fora = r.bottom < 0 || r.top > innerHeight
        return { nome: (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 32), tag: e.tagName, visivel, y: Math.round(r.top + scrollY), x: Math.round(r.left), encoberto: +encoberto.toFixed(2), por, fora }
      })
      if (!s) continue
      if (s.dev) continue
      paradas.push(s)
    }
    const semVisivel = paradas.filter((x) => !x.visivel).map((x) => x.tag + " " + x.nome)
    const encobertos = paradas.filter((x) => x.encoberto >= 0.5 || x.fora).map((x) => `${x.nome} (${Math.round(x.encoberto * 100)}% por ${x.por}${x.fora ? ", fora da tela" : ""})`)
    const parciais = paradas.filter((x) => x.encoberto > 0 && x.encoberto < 0.5).map((x) => `${x.nome} (${Math.round(x.encoberto * 100)}%)`)
    let saltos = []
    for (let i = 1; i < paradas.length; i++) if (paradas[i].y < paradas[i - 1].y - 200) saltos.push(`${paradas[i - 1].nome}@${paradas[i - 1].y} -> ${paradas[i].nome}@${paradas[i].y}`)
    const linha = { vp: w, rota: r, n: paradas.length, semVisivel: [...new Set(semVisivel)], encobertos: [...new Set(encobertos)], parciais: [...new Set(parciais)].slice(0, 8), saltos: saltos.slice(0, 6), primeiras: paradas.slice(0, 8).map((x) => x.nome) }
    res.push(linha)
    console.log(JSON.stringify(linha))
    await p.close()
  }
}
await b.close()
writeFileSync(`../ux/evidencias/R6/A11Y-12/ordem-foco-${process.env.TAG ?? "geral"}.json`, JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R4", res }, null, 1))
