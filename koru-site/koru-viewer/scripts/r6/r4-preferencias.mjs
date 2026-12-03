// R6 revisor R4 (A11Y-14): prefers-reduced-motion, zoom 200% e "nada depende só de cor".
// 1) reduce: lista animações (document.getAnimations) que mexem em transform/translate/posição ao carregar
//    e ao abrir menu/sumário/chat; confere scroll-behavior e se o carrossel da home anda sozinho.
// 2) zoom 200%: 1440×900 a 200% = viewport CSS 720×450 (DPR 2); 1280×800 a 200% = 640×400.
//    Mede rolagem horizontal, texto cortado, fração da altura tomada por fixos/sticky e se os controles seguem alcançáveis.
// 3) cor: links/termos no texto corrido com marca além da cor; indicadores de estado (pontos do carrossel, abas, filtros).
// Uso: BASE=http://localhost:3000 node scripts/r6/r4-preferencias.mjs
import { chromium } from "playwright"
import { writeFileSync } from "node:fs"
import { medirNaPagina } from "./r4-medidas-pagina.mjs"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const out = { data: new Date().toISOString(), rodada: "R6 revisor R4", reduce: [], zoom: [], cor: [] }
const anims = (p) => p.evaluate(() => document.getAnimations().map((a) => {
  const kf = a.effect?.getKeyframes?.() ?? []
  const props = [...new Set(kf.flatMap((k) => Object.keys(k).filter((x) => !["offset", "easing", "composite", "computedOffset"].includes(x))))]
  const alvo = a.effect?.target
  const dur = a.effect?.getTiming?.().duration
  return { nome: a.animationName || a.transitionProperty || a.constructor.name, props, dur, alvo: alvo ? alvo.tagName + "." + String(alvo.className).slice(0, 40) : "", estado: a.playState }
}).filter((x) => x.props.some((p) => /transform|translate|scale|rotate|top|left|right|bottom|margin|inset/.test(p)) && Number(x.dur) > 10))
async function ir(p, r) { await p.goto(base + r, { waitUntil: "load", timeout: 240000 }); await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}) }
// ---- 1) reduce
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
  const p = await ctx.newPage()
  for (const [r, acao] of [["/", null], ["/", "Menu"], ["/", "Conversar com a história"], ["/livro/01", null], ["/livro/01", "Sumário"], ["/livro/01", "Tamanho da letra e outras ações"], ["/livro/01", "termo"], ["/personagens/temiku", null], ["/mundo", null], ["/admin", null], ["/admin/leitoras", null], ["/admin/texto/livro/01", "Opções"]]) {
    await ir(p, r)
    await p.waitForTimeout(120)
    const carga = await anims(p)
    let abrir = []
    if (acao) {
      const loc = acao === "termo" ? p.locator("main button[aria-haspopup]").first() : p.getByRole("button", { name: acao, exact: true }).first()
      if (await loc.isVisible().catch(() => false)) {
        await loc.click(); await p.waitForTimeout(60)
        abrir = await anims(p)
        await p.waitForTimeout(600); await p.keyboard.press("Escape"); await p.waitForTimeout(60)
        abrir = abrir.concat((await anims(p)).map((x) => ({ ...x, fase: "fechar" })))
      } else abrir = [{ nome: "gatilho não visível" }]
    }
    const sb = await p.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    let carrossel = null
    if (r === "/" && !acao) {
      carrossel = await p.evaluate(async () => { const t = document.querySelector("[data-trilho]"); if (!t) return "sem trilho"; const a = t.scrollLeft; await new Promise((r) => setTimeout(r, 9000)); return { antes: a, depois: t.scrollLeft } })
    }
    const linha = { vp: w, rota: r, acao, scrollBehavior: sb, carga, abrir, carrossel }
    out.reduce.push(linha)
    console.log("reduce", w, r, acao ?? "", "carga", carga.length, "abrir", abrir.length, abrir.slice(0, 2).map((x) => x.nome + ":" + (x.props ?? []).join("/") + "@" + x.alvo).join(" ; "), "sb", sb, carrossel ? JSON.stringify(carrossel) : "")
  }
  await ctx.close()
}
// ---- 2) zoom 200%
const rotasZoom = ["/", "/livro/01", "/contos/amara", "/biblia/parte-06", "/mundo", "/personagens/temiku", "/perguntas-ao-mundo", "/entrar", "/admin", "/admin/leitoras", "/admin/conexoes", "/admin/arquivo", "/admin/texto/livro/01"]
for (const [w, h, rotulo] of [[720, 450, "1440x900@200%"], [640, 400, "1280x800@200%"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const p = await ctx.newPage()
  for (const r of rotasZoom) {
    await ir(p, r); await p.waitForTimeout(500)
    const m = await p.evaluate(medirNaPagina)
    const fixos = await p.evaluate(() => {
      let topo = 0, base = 0
      for (const x of document.querySelectorAll("body *")) { const c = getComputedStyle(x); if (!(c.position === "fixed" || c.position === "sticky")) continue; if (x.closest("nextjs-portal")) continue; const r = x.getBoundingClientRect(); if (r.height < 4 || r.width < innerWidth * 0.3 || !x.checkVisibility()) continue; if (r.top <= 1 && r.bottom < innerHeight / 2) topo = Math.max(topo, r.bottom); if (r.bottom >= innerHeight - 1 && r.top > innerHeight / 2) base = Math.max(base, innerHeight - r.top) }
      return { topo: Math.round(topo), base: Math.round(base), fracao: +((topo + base) / innerHeight).toFixed(2) }
    })
    const ctrls = await p.evaluate(() => ["Sumário", "Tamanho da letra e outras ações", "Menu"].map((n) => { const e = [...document.querySelectorAll("button")].find((x) => (x.getAttribute("aria-label") || x.textContent.trim()) === n); return e ? n + ":" + (e.checkVisibility() ? "visível" : "oculto") : null }).filter(Boolean))
    const linha = { zoom: rotulo, rota: r, rolagemH: m.rolagemH, sw: m.sw, nFora: m.nFora, fora: m.foraDaTela.slice(0, 4), nCortado: m.nCortado, cortado: m.cortado.slice(0, 4), sobreFluxo: m.sobre.filter((x) => !x.fixo).slice(0, 4), fixos, ctrls }
    out.zoom.push(linha)
    console.log("zoom", rotulo, r, "rolagemH", m.rolagemH, "fora", m.nFora, "cortado", m.nCortado, "sobreFluxo", linha.sobreFluxo.length, "fixos", JSON.stringify(fixos), ctrls.join(","))
    if (["/livro/01", "/", "/admin/texto/livro/01"].includes(r)) await p.screenshot({ path: `../ux/evidencias/R6/A11Y-14/zoom-${w}${r.replace(/\//g, "_")}.png` })
  }
  await ctx.close()
}
// ---- 3) cor
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  for (const r of ["/", "/livro/01", "/biblia/parte-08", "/biblia/glossario-de-lugares", "/mundo", "/admin", "/admin/leitoras", "/admin/conexoes", "/admin/arquivo"]) {
    await ir(p, r); await p.waitForTimeout(500)
    const c = await p.evaluate(() => {
      const so = []
      for (const a of document.querySelectorAll("main p a, main li a, main td a, main p button, main li button, main td button")) {
        if (!a.checkVisibility()) continue
        const cs = getComputedStyle(a), ps = getComputedStyle(a.parentElement)
        const marca = cs.textDecorationLine !== "none" || cs.borderBottomStyle !== "none" || Math.abs(parseInt(cs.fontWeight) - parseInt(ps.fontWeight)) >= 200 || cs.backgroundImage !== "none"
        if (!marca) so.push((a.textContent || "").trim().slice(0, 30))
      }
      // indicadores de estado: elementos com aria-current/aria-pressed/aria-selected/data-ativo — o ativo difere só na cor?
      const est = []
      const grupos = new Map()
      for (const e of document.querySelectorAll("[aria-current], [aria-pressed], [aria-selected], [data-ativo], [data-state=active], [data-state=on]")) {
        if (!e.checkVisibility()) continue
        const pai = e.parentElement; if (!grupos.has(pai)) grupos.set(pai, []); grupos.get(pai).push(e)
      }
      for (const [pai, els] of grupos) {
        if (els.length < 2) continue
        const ativo = els.find((e) => e.getAttribute("aria-current") && e.getAttribute("aria-current") !== "false" || e.getAttribute("aria-pressed") === "true" || e.getAttribute("aria-selected") === "true" || e.getAttribute("data-ativo") === "true" || e.dataset.state === "active" || e.dataset.state === "on")
        const outro = els.find((e) => e !== ativo)
        if (!ativo || !outro) continue
        const A = getComputedStyle(ativo), O = getComputedStyle(outro), ra = ativo.getBoundingClientRect(), ro = outro.getBoundingClientRect()
        const difNaoCor = A.fontWeight !== O.fontWeight || A.textDecorationLine !== O.textDecorationLine || A.borderTopWidth !== O.borderTopWidth || A.borderTopStyle !== O.borderTopStyle || Math.abs(ra.width - ro.width) > 2 || Math.abs(ra.height - ro.height) > 2 || A.outlineStyle !== O.outlineStyle || A.boxShadow !== O.boxShadow
        const difFundo = A.backgroundColor !== O.backgroundColor
        est.push({ grupo: pai.tagName + "." + String(pai.className).slice(0, 30), ativo: (ativo.getAttribute("aria-label") || ativo.textContent).trim().slice(0, 20), difNaoCor, difFundo, peso: A.fontWeight + "/" + O.fontWeight })
      }
      return { linksSoCor: so.slice(0, 8), nLinksSoCor: so.length, estados: est }
    })
    out.cor.push({ vp: w, rota: r, ...c })
    console.log("cor", w, r, "linksSóCor", c.nLinksSoCor, c.linksSoCor.slice(0, 3).join("|"), "estados", JSON.stringify(c.estados.filter((x) => !x.difNaoCor)))
  }
  await p.close()
}
await b.close()
writeFileSync("../ux/evidencias/R6/A11Y-14/preferencias.json", JSON.stringify(out, null, 1))
