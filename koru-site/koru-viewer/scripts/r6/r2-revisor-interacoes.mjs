// R6 · Revisor R2 rodada 1: CTL-01/CTL-02 (interação), TIP-03 (WCAG 1.4.12), TIP-04 (média por parágrafo, 390/1024/1440), TIP-02 (Inter Tight < 24px).
// Uso (Git Bash): MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/R2-revisao node scripts/r6/r2-revisor-interacoes.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/R2-revisao"
fs.mkdirSync(out, { recursive: true })
const QUATRO = { livro: "/livro/01", conto: "/contos/amara", biblia: "/biblia/parte-01", mundo: "/mundo" }
const TODAS = [
  ...["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "epilogo"].map((c) => `/livro/${c}`),
  ...["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo", "temiku"].map((c) => `/contos/${c}`),
  ...["00", "01", "02", "03", "04", "05", "06", "07", "08"].map((n) => `/biblia/parte-${n}`),
  "/mundo",
]
const b = await chromium.launch({ channel: "chrome" })
const res = { data: new Date().toISOString(), cpl: {}, interTightPequeno: {}, wcag1412: {}, ctl: {} }

async function ir(p, u) {
  await p.goto(base + u, { waitUntil: "networkidle", timeout: 120000 })
  await p.waitForTimeout(500)
}

// ---- TIP-04 / TIP-02 ----
for (const [w, h] of [[390, 844], [1024, 768], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const u of TODAS) {
    await ir(p, u)
    const r = await p.evaluate(() => {
      const corpo = document.querySelector('[data-slot="leitura-corpo"]')
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
      const ps = [...corpo.querySelectorAll("p")].filter((x) => x.textContent.trim().length > 140 && vis(x) && !x.closest("table,blockquote,li,aside,figure,[data-slot=fim-de-texto]"))
      const linhas = (p) => {
        const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
        const por = new Map()
        let n
        while ((n = w.nextNode())) {
          for (let i = 0; i < n.textContent.length; i++) {
            const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1)
            const rs = r.getClientRects(); if (!rs.length) continue
            const k = Math.round(rs[rs.length - 1].top / 4)
            por.set(k, (por.get(k) ?? 0) + 1)
          }
        }
        return [...por.entries()].sort((a, c) => a[0] - c[0]).map((e) => e[1]).slice(0, -1)
      }
      const cpl = ps.slice(0, 10).map((p) => { const l = linhas(p); return l.length ? Math.round(l.reduce((a, c) => a + c, 0) / l.length) : null }).filter((x) => x !== null)
      const it = [...document.querySelectorAll("main *")].filter((e) => {
        if (!vis(e) || ![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return false
        const cs = getComputedStyle(e)
        return /inter ?tight/i.test(cs.fontFamily) && parseFloat(cs.fontSize) < 24 && e.closest("[data-slot=leitura-shell]")
      }).map((e) => `${e.tagName}:${getComputedStyle(e).fontSize}/${getComputedStyle(e).fontWeight}:${e.textContent.trim().slice(0, 30)}`)
      // hierarquia por página
      const fs = (sel) => { const e = [...document.querySelectorAll(sel)].find(vis); return e ? parseFloat(getComputedStyle(e).fontSize) : null }
      return { cpl, it: [...new Set(it)].slice(0, 6), h1: fs("main h1"), h2: fs("[data-slot=leitura-corpo] h2"), h3: fs("[data-slot=leitura-corpo] h3"), p: ps[0] ? parseFloat(getComputedStyle(ps[0]).fontSize) : null }
    })
    res.cpl[`${u}@${w}`] = r
    if (r.it.length) res.interTightPequeno[`${u}@${w}`] = r.it
  }
  await ctx.close()
}

// ---- TIP-03: WCAG 1.4.12 ----
const CSS1412 = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const [tipo, u] of Object.entries(QUATRO)) {
    await ir(p, u)
    await p.addStyleTag({ content: CSS1412 })
    await p.waitForTimeout(400)
    const r = await p.evaluate(() => {
      const probs = []
      for (const e of document.querySelectorAll("body *")) {
        const r = e.getBoundingClientRect()
        if (!r.width || !r.height) continue
        if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue
        if (e.closest(".sr-only,[aria-hidden=true]")) continue
        const cs = getComputedStyle(e)
        const corta = (v) => v === "hidden" || v === "clip"
        let a = e
        // ancestral com overflow oculto que corta o texto
        while (a && a !== document.body) {
          const ca = getComputedStyle(a)
          if ((corta(ca.overflowX) || corta(ca.overflowY)) && (a.scrollWidth > a.clientWidth + 1 || a.scrollHeight > a.clientHeight + 1) && !a.classList.contains("sr-only")) {
            probs.push(`${a.tagName}.${(a.getAttribute("data-slot") || a.className || "").toString().slice(0, 40)} sw${a.scrollWidth}/cw${a.clientWidth} sh${a.scrollHeight}/ch${a.clientHeight} <- ${e.textContent.trim().slice(0, 30)}`)
            break
          }
          a = a.parentElement
        }
        if (cs.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth) probs.push(`ellipsis ${e.tagName}: ${e.textContent.trim().slice(0, 30)}`)
      }
      const docW = document.documentElement.scrollWidth
      return { probs: [...new Set(probs)].slice(0, 12), rolagemHorizontal: docW > innerWidth, docW }
    })
    res.wcag1412[`${tipo}@${w}`] = r
    await p.screenshot({ path: path.join(out, `wcag1412-${tipo}-${w}.png`) })
  }
  await ctx.close()
}

// ---- CTL-01 / CTL-02 ----
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const r = { popover: {}, sheet: {} }
  for (const [tipo, u] of Object.entries(QUATRO)) {
    await ir(p, u)
    await p.evaluate(() => { try { localStorage.removeItem("koru:texto") } catch {} })
    await ir(p, u)
    await p.click('[data-controle="tamanho"]')
    await p.waitForTimeout(400)
    r.popover[tipo] = await p.evaluate(() => {
      const pop = document.querySelector("[data-slot=popover-tamanho]")
      if (!pop) return null
      return {
        role: pop.getAttribute("role"), label: pop.getAttribute("aria-label"),
        itens: [...pop.querySelectorAll("button,a")].map((x) => { const r = x.getBoundingClientRect(); return `${x.getAttribute("aria-label") || x.textContent.trim()}|${Math.round(r.width)}x${Math.round(r.height)}` }),
        atual: pop.querySelector("[data-slot=tamanho-atual]")?.textContent.trim(),
        ariaLive: pop.querySelector("[data-slot=tamanho-atual]")?.getAttribute("aria-live"),
      }
    })
    await p.screenshot({ path: path.join(out, `ctl-popover-${tipo}-${w}.png`) })
    await p.keyboard.press("Escape")
    await p.waitForTimeout(300)
    await p.click('[data-controle="sumario"]')
    await p.waitForTimeout(600)
    r.sheet[tipo] = await p.evaluate(() => {
      const d = [...document.querySelectorAll("[role=dialog]")].find((x) => x.getBoundingClientRect().width > 0)
      if (!d) return null
      const alvos = [...d.querySelectorAll("button,a")].map((x) => { const r = x.getBoundingClientRect(); return { t: (x.getAttribute("aria-label") || x.textContent.trim()).slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) } })
      return { label: d.getAttribute("aria-label") || d.querySelector("h2")?.textContent.trim(), nAlvos: alvos.length, pequenos: alvos.filter((a) => a.h < 44 || a.w < 44).slice(0, 8) }
    })
    await p.screenshot({ path: path.join(out, `ctl-sumario-${tipo}-${w}.png`) })
    await p.keyboard.press("Escape")
    await p.waitForTimeout(300)
  }
  // persistência: A+ duas vezes no livro, depois conto, reload, bíblia, mundo
  const medir = () => p.evaluate(() => {
    const shell = document.querySelector("[data-slot=leitura-shell]")
    const corpo = document.querySelector("[data-slot=leitura-corpo]")
    const pp = [...corpo.querySelectorAll("p")].find((x) => x.textContent.length > 140)
    return { escalaShell: shell?.style.getPropertyValue("--escala"), p: getComputedStyle(pp).fontSize, h1: getComputedStyle(document.querySelector("main h1")).fontSize, ls: (() => { try { return localStorage.getItem("koru:texto") } catch { return "erro" } })() }
  })
  await ir(p, QUATRO.livro)
  const antes = await medir()
  await p.click('[data-controle="tamanho"]')
  await p.waitForTimeout(300)
  await p.click('[aria-label="Aumentar a letra"]')
  await p.waitForTimeout(200)
  await p.click('[aria-label="Aumentar a letra"]')
  await p.waitForTimeout(300)
  const anuncio = await p.evaluate(() => document.querySelector("[data-slot=tamanho-atual]")?.textContent.trim())
  await p.keyboard.press("Escape")
  const depois = await medir()
  await ir(p, QUATRO.conto)
  const outraPagina = await medir()
  await p.reload({ waitUntil: "networkidle" })
  await p.waitForTimeout(500)
  const recarregada = await medir()
  await ir(p, QUATRO.biblia)
  const biblia = await medir()
  await ir(p, QUATRO.mundo)
  const mundo = await medir()
  // navegação client-side (link "Próximo" no fim do texto)
  await ir(p, "/contos/amara")
  const prox = await p.$('[data-slot="proximo"] a, a[data-slot="proximo"]')
  let clientSide = null
  if (prox) {
    await prox.evaluate((a) => a.click())
    await p.waitForURL((x) => !x.pathname.endsWith("/amara"), { timeout: 30000 }).catch(() => {})
    await p.waitForTimeout(1200)
    clientSide = { url: p.url(), ...(await medir()) }
  }
  // CLS ao aplicar a escala salva (FOUC: a página pinta em 100% e depois salta?)
  const ctx2 = await b.newContext({ viewport: { width: w, height: h } })
  await ctx2.addInitScript(() => { try { localStorage.setItem("koru:texto", "4") } catch {} })
  const p2 = await ctx2.newPage()
  await p2.goto(base + "/livro/02", { waitUntil: "commit" })
  const primeiro = await p2.waitForSelector("[data-slot=leitura-corpo] p", { timeout: 60000 }).then(() => p2.evaluate(() => getComputedStyle(document.querySelector("[data-slot=leitura-corpo] p")).fontSize))
  await p2.waitForLoadState("networkidle")
  const final = await p2.evaluate(() => getComputedStyle(document.querySelector("[data-slot=leitura-corpo] p")).fontSize)
  await ctx2.close()
  r.persistencia = { antes, anuncio, depois, outraPagina, recarregada, biblia, mundo, clientSide, escalaNoPrimeiroHTML: primeiro, escalaFinal: final }
  res.ctl[w] = r
  await ctx.close()
}
fs.writeFileSync(path.join(out, "interacoes.json"), JSON.stringify(res, null, 1))
await b.close()
console.log("ok")
