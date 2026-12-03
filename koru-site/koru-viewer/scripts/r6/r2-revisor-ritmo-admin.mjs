// R6 · Revisor R2 rodada 1: TIP-06 (ritmo vertical entre telas equivalentes do admin) e TIP-01 (tamanhos no admin).
// Uso (Git Bash): MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/R2-revisao node scripts/r6/r2-revisor-ritmo-admin.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/R2-revisao"
const ROTAS = ["/admin", "/admin/texto/novo", "/admin/arquivo", "/admin/arquivo/banners", "/admin/arquivo/cadastros", "/admin/arquivo/configuracoes", "/admin/arquivo/imagens", "/admin/arquivo/conversas", "/admin/arquivo/home", "/admin/leitoras", "/admin/banners", "/admin/conexoes"]
const b = await chromium.launch({ channel: "chrome" })
const res = {}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const u of ROTAS) {
    let st
    try { st = (await p.goto(base + u, { waitUntil: "networkidle", timeout: 120000 }))?.status() } catch { st = "timeout" }
    await p.waitForTimeout(500)
    const m = await p.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" }
      const main = document.querySelector("main") ?? document.body
      const h1 = [...main.querySelectorAll("h1")].find(vis)
      const R = (e) => e.getBoundingClientRect()
      // cabeçalho da página: h1 e o próximo bloco visível depois do cabeçalho
      let cab = h1
      while (cab && cab.parentElement && cab.parentElement !== main && cab.parentElement.children.length <= 3) cab = cab.parentElement
      let prox = cab?.nextElementSibling
      while (prox && !vis(prox)) prox = prox.nextElementSibling
      const h2s = [...main.querySelectorAll("h2")].filter(vis)
      const h2Antes = h2s.slice(0, 5).map((x) => {
        // seção que contém o h2 e a seção anterior
        let s = x
        while (s.parentElement && s.parentElement !== main && !s.previousElementSibling) s = s.parentElement
        const a = s.previousElementSibling
        return a && vis(a) ? Math.round(R(s).top - R(a).bottom) : null
      })
      const tam = new Set()
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let n
      while ((n = tw.nextNode())) {
        if (!n.textContent.trim()) continue
        const el = n.parentElement
        if (!el || el.closest(".sr-only,[hidden],[aria-hidden=true],script,style") || !vis(el)) continue
        tam.add(Math.round(parseFloat(getComputedStyle(el).fontSize) * 100) / 100)
      }
      return {
        h1: h1 ? { t: h1.textContent.trim().slice(0, 30), fs: getComputedStyle(h1).fontSize, fam: getComputedStyle(h1).fontFamily.split(",")[0], top: Math.round(R(h1).top + scrollY), left: Math.round(R(h1).left) } : null,
        cabParaConteudo: cab && prox ? Math.round(R(prox).top - R(cab).bottom) : null,
        h2Antes,
        h2fs: [...new Set(h2s.map((x) => getComputedStyle(x).fontSize))],
        tamanhos: [...tam].sort((a, c) => a - c),
      }
    })
    res[`${u}@${w}`] = { status: st, ...m }
    if (w === 1440 || w === 390) await p.screenshot({ path: path.join(out, `admin${u.replace(/\//g, "_")}-${w}.png`) })
  }
  await ctx.close()
}
fs.writeFileSync(path.join(out, "ritmo-admin.json"), JSON.stringify(res, null, 1))
await b.close()
for (const [k, v] of Object.entries(res)) console.log(k, v.status, JSON.stringify(v.h1), "cab→conteudo", v.cabParaConteudo, "h2antes", v.h2Antes.join(","), "h2fs", v.h2fs.join(","), "tam", v.tamanhos.join(","))
