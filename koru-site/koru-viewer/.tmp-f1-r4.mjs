import { chromium } from "@playwright/test"
import fs from "node:fs"
const base = "http://localhost:3200"
const ev = "../ux/evidencias"
const rotas = "/ /livro/01 /livro/07 /livro/epilogo /contos/amara /contos/kairo /biblia/parte-01 /biblia/glossario-de-koru /mundo /personagens/temiku /personagens/oruku /perguntas-ao-mundo /perguntas-ao-mundo/exemplo-luz /entrar /manutencao /nao-existe /admin /admin/texto/novo /admin/texto/livro/01 /admin/leitoras /admin/leitoras/contos/amara?periodo=7d /admin/arquivo /admin/arquivo/imagens /admin/arquivo/imagens/capa /admin/arquivo/banners /admin/arquivo/home /admin/arquivo/conversas /admin/arquivo/cadastros /admin/arquivo/configuracoes /biblia/parte-03 /contos/temiku".split(" ")
const so = process.argv[2] ? process.argv[2].split(",") : null
const browser = await chromium.launch()
const out = { data: new Date().toISOString(), rotas: [], dialogo: [] }
for (const w of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } })
  const page = await ctx.newPage()
  page.setDefaultTimeout(120000)
  for (const r of rotas) {
    if (so && !so.includes(r)) continue
    const reg = { rota: r, w }
    try {
      await page.goto(base + r, { waitUntil: "load", timeout: 120000 })
      await page.waitForTimeout(800)
      reg.final = new URL(page.url()).pathname
      reg.familias = await page.evaluate(async () => { await document.fonts.ready; return [...new Set([...document.fonts].filter(f => f.status === "loaded").map(f => f.family.replace(/"/g, "")))] })
      const vistos = new Set(), reto = []
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press("Tab")
        const f = await page.evaluate(() => {
          const el = document.activeElement
          if (!el || el === document.body) return null
          const cs = getComputedStyle(el), b = el.getBoundingClientRect()
          const raio = ["TopLeft","TopRight","BottomRight","BottomLeft"].map(c => parseFloat(cs[`border${c}Radius`]))
          const d = `${el.tagName.toLowerCase()}${el.type ? `[${el.type}]` : ""} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)}" .${(el.getAttribute("class") || "").slice(0, 80)}`
          return { d, raio, outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0, w: Math.round(b.width), h: Math.round(b.height), full: b.width >= innerWidth - 2 }
        })
        if (!f) continue
        if (vistos.has(f.d)) { if (vistos.size > 3) break; else continue }
        vistos.add(f.d)
        if (f.outline && f.raio.every(x => x === 0) && !f.full) reto.push(f)
      }
      reg.focaveisVistos = vistos.size; reg.focoReto = reto
    } catch (e) { reg.erro = String(e).slice(0, 200) }
    console.log(JSON.stringify(reg))
    out.rotas.push(reg)
  }
  // diálogo de busca sob reduce
  if (!so || so.includes("dialogo")) {
    try {
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.goto(base + "/mundo", { waitUntil: "load", timeout: 120000 })
      await page.waitForTimeout(1500)
      const t0 = Date.now()
      await page.keyboard.press("Control+k")
      await page.waitForSelector("[role=dialog]", { timeout: 30000 })
      const abrir = await page.evaluate(() => document.getAnimations().map(a => ({ n: a.animationName || a.transitionProperty || "?", d: a.effect?.getTiming().duration, it: a.effect?.getTiming().iterations })))
      const tAbrir = Date.now() - t0
      await page.waitForTimeout(400)
      const f = await page.evaluate(() => { const el = document.activeElement, cs = getComputedStyle(el); return { tag: el.tagName, raio: cs.borderTopLeftRadius } })
      const t1 = Date.now()
      await page.keyboard.press("Escape")
      await page.waitForSelector("[role=dialog]", { state: "detached", timeout: 30000 }).catch(() => {})
      const fechar = await page.evaluate(() => document.getAnimations().map(a => ({ n: a.animationName || a.transitionProperty || "?", d: a.effect?.getTiming().duration, it: a.effect?.getTiming().iterations })))
      const x = { w, abrir, tAbrirMs: tAbrir, focoNoDialogo: f, fechar, tFecharMs: Date.now() - t1, maxDuracao: Math.max(0, ...[...abrir, ...fechar].map(a => Number(a.d) || 0)), infinitas: [...abrir, ...fechar].filter(a => a.it === Infinity).length }
      console.log(JSON.stringify(x)); out.dialogo.push(x)
      await page.emulateMedia({ reducedMotion: null })
    } catch (e) { out.dialogo.push({ w, erro: String(e).slice(0, 200) }); console.log("dialogo erro", String(e).slice(0,200)) }
  }
  await ctx.close()
}
await browser.close()
fs.mkdirSync(`${ev}/FORM-01`, { recursive: true })
fs.writeFileSync(`${ev}/FORM-01/2026-11-04-r4-foco-fontes-${process.argv[3] || "todas"}.json`, JSON.stringify(out, null, 1))
