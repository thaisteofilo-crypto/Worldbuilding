/*
 * Revisão R8 · rodada 3 (revisor independente) · lente boas práticas + texto (2026-12-07).
 * Mede na /mundo ao vivo (http://localhost:3210):
 *  - M8-BP-01: console.error, pageerror e avisos de hidratação em /mundo, / e /mundo → card → voltar (390 e 1440);
 *  - M8-PERF-01: CLS (layout-shift buffered) do carregamento até rolar ao fim e voltar; varredura dos img dos cards;
 *  - M8-UI-02: viúvas/órfãs (Range.getClientRects) e pontuação em 320/390/768/1024/1440.
 * Uso: node console-cls-texto.cjs   (cwd qualquer; Playwright do koru-viewer)
 */
const path = require("path")
const fs = require("fs")
const { chromium } = require(path.resolve(__dirname, "../../../../../koru-viewer/node_modules/playwright"))

const BASE = "http://localhost:3210"
const RAIZ = path.resolve(__dirname, "..")
const salvar = (id, nome, dado) => fs.writeFileSync(path.join(RAIZ, id, nome), JSON.stringify(dado, null, 1))

function ouvinte(page, lista, rotulo) {
  page.on("console", (m) => {
    const t = m.text()
    if (m.type() === "error" || (m.type() === "warning" && /hydrat|did not match|server rendered/i.test(t)))
      lista.push({ rota: rotulo(), tipo: m.type(), texto: t.slice(0, 400) })
  })
  page.on("pageerror", (e) => lista.push({ rota: rotulo(), tipo: "pageerror", texto: String(e).slice(0, 400) }))
}

async function esperar(page) {
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.waitForTimeout(800)
}

async function console_(browser, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  const page = await ctx.newPage(); page.setDefaultTimeout(120000)
  const msgs = []
  let rota = ""
  ouvinte(page, msgs, () => rota)
  const passos = []
  rota = "/mundo"; await page.goto(BASE + "/mundo"); await esperar(page); passos.push(rota)
  rota = "/"; await page.goto(BASE + "/"); await esperar(page); passos.push(rota)
  // /mundo → 1º card de cada trilho → voltar
  for (const idx of [0, 1, 2]) {
    rota = "/mundo"; await page.goto(BASE + "/mundo"); await esperar(page)
    const links = page.locator("main section ul li a")
    const trilhos = page.locator("main section:has(ul li a[href]) ")
    const alvo = page.locator("main ul").filter({ has: page.locator("li a .aspect-square") }).nth(idx).locator("li a").first()
    if (!(await alvo.count())) continue
    const href = await alvo.getAttribute("href")
    await alvo.scrollIntoViewIfNeeded()
    await alvo.click()
    await page.waitForURL((u) => u.pathname === href, { timeout: 30000 }).catch(() => {})
    rota = href; await esperar(page); passos.push(href)
    await page.goBack(); rota = "/mundo (voltar)"; await esperar(page); passos.push(rota)
    void links; void trilhos
  }
  await ctx.close()
  return { viewport: `${w}x${h}`, passos, mensagens: msgs }
}

async function cls(browser, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => {
    window.__cls = 0; window.__shifts = []
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (e.hadRecentInput) continue
        window.__cls += e.value
        window.__shifts.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), fontes: (e.sources || []).map((s) => (s.node && s.node.nodeName ? s.node.nodeName + "." + String(s.node.className || "").slice(0, 60) : "?")) })
      }
    }).observe({ type: "layout-shift", buffered: true })
  })
  const page = await ctx.newPage(); page.setDefaultTimeout(120000)
  await page.goto(BASE + "/mundo"); await esperar(page)
  const carga = await page.evaluate(() => window.__cls)
  const H = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= H; y += Math.round(h * 0.8)) { await page.mouse.wheel(0, Math.round(h * 0.8)); await page.waitForTimeout(250) }
  await page.waitForTimeout(800)
  for (let y = H; y >= 0; y -= Math.round(h * 0.8)) { await page.mouse.wheel(0, -Math.round(h * 0.8)); await page.waitForTimeout(150) }
  await page.waitForTimeout(800)
  const r = await page.evaluate(() => ({ cls: window.__cls, shifts: window.__shifts }))
  // imagens dos cards
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300)
  const imgs = await page.evaluate(() => {
    return [...document.querySelectorAll("main ul li a img")].map((i) => {
      const b = i.getBoundingClientRect()
      const caixa = i.closest(".aspect-square")
      return { src: (i.currentSrc || i.src).slice(-70), sizes: i.getAttribute("sizes"), loading: i.getAttribute("loading"), fetchpriority: i.getAttribute("fetchpriority"), aspectSquare: !!caixa, noPrimeiroViewport: b.top < innerHeight && b.bottom > 0 && b.left < innerWidth && b.right > 0 }
    })
  })
  await page.screenshot({ path: path.join(RAIZ, "M8-PERF-01", `mundo-${w}.png`) })
  await ctx.close()
  return { viewport: `${w}x${h}`, clsCarga: +carga.toFixed(4), clsTotal: +r.cls.toFixed(4), shifts: r.shifts, imgs }
}

async function texto(browser, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  const page = await ctx.newPage(); page.setDefaultTimeout(120000)
  await page.goto(BASE + "/mundo"); await esperar(page)
  // abre os details das regras para medir também o texto interno
  await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
  await page.waitForTimeout(400)
  const r = await page.evaluate(() => {
    function linhas(el) {
      const range = document.createRange()
      const tops = []
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const palavras = [] // {top, texto}
      let n
      while ((n = walker.nextNode())) {
        const s = n.textContent
        const re = /\S+/g
        let m
        while ((m = re.exec(s))) {
          range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length)
          const rs = range.getClientRects()
          if (!rs.length || rs[0].width === 0) continue
          palavras.push({ top: Math.round(rs[rs.length - 1].top), p: m[0] })
        }
      }
      const grupos = []
      for (const p of palavras) {
        const g = grupos.find((x) => Math.abs(x.top - p.top) <= 3)
        if (g) g.ps.push(p.p); else grupos.push({ top: p.top, ps: [p.p] })
      }
      grupos.sort((a, b) => a.top - b.top)
      return grupos.map((g) => g.ps.join(" "))
    }
    const visivel = (el) => { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" }
    const main = document.querySelector("main")
    const alvos = []
    const add = (tipo, el) => { if (el && visivel(el) && el.textContent.trim()) alvos.push({ tipo, el }) }
    main.querySelectorAll("h1").forEach((e) => add("h1", e))
    main.querySelectorAll("h2").forEach((e) => add("h2", e))
    main.querySelectorAll("ul li a h3").forEach((e) => add("card-nome", e))
    main.querySelectorAll("ul li a p").forEach((e) => add("card-rotulo", e))
    // lede: 1º p depois do h1 dentro do cabeçalho
    const h1 = main.querySelector("h1")
    const lede = h1 && h1.parentElement && [...h1.parentElement.querySelectorAll("p")].find((p) => p.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_PRECEDING)
    add("lede", lede)
    const ol = [...main.querySelectorAll("ol")].find((o) => o.querySelector("details"))
    if (ol) {
      ol.querySelectorAll(":scope > li").forEach((li) => {
        li.querySelectorAll("h3, summary, p, dd, dt").forEach((e) => {
          if (e.querySelector("p, h3, dd, dt")) return
          add("regra-" + e.tagName.toLowerCase(), e)
        })
      })
    }
    const out = []
    for (const { tipo, el } of alvos) {
      const ls = linhas(el)
      const ultima = ls[ls.length - 1] || ""
      const viuva = ls.length > 1 && (ultima.split(/\s+/).length === 1 || ultima.length < 10)
      const t = el.textContent.replace(/\s+/g, " ").trim()
      let pont = null
      if (["h1", "h2", "card-nome", "card-rotulo", "regra-h3"].includes(tipo) && /\.$/.test(t)) pont = "ponto final em título/rótulo"
      if (["lede", "regra-p", "regra-dd"].includes(tipo) && !/[.!?…:]$/.test(t)) pont = "descrição sem ponto final"
      out.push({ tipo, texto: t.slice(0, 120), nLinhas: ls.length, ultima, viuva, pont })
    }
    return out
  })
  const fail = r.filter((x) => x.viuva || x.pont)
  await page.screenshot({ path: path.join(RAIZ, "M8-UI-02", `mundo-${w}-details-abertos.png`), fullPage: true })
  await ctx.close()
  return { viewport: `${w}x${h}`, total: r.length, falhas: fail, porTipo: r.reduce((a, x) => ((a[x.tipo] = (a[x.tipo] || 0) + 1), a), {}), itens: r }
}

;(async () => {
  const browser = await chromium.launch()
  const data = new Date().toISOString()
  const bp = { data, rodada: "r3", resultados: [] }
  for (const [w, h] of [[390, 844], [1440, 900]]) bp.resultados.push(await console_(browser, w, h))
  salvar("M8-BP-01", "console.json", bp)
  const perf = { data, rodada: "r3", resultados: [] }
  for (const [w, h] of [[390, 844], [1440, 900]]) perf.resultados.push(await cls(browser, w, h))
  salvar("M8-PERF-01", "cls-imagens.json", perf)
  const tx = { data, rodada: "r3", resultados: [] }
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) tx.resultados.push(await texto(browser, w, h))
  salvar("M8-UI-02", "texto.json", tx)
  await browser.close()
  console.log(JSON.stringify({
    console: bp.resultados.map((r) => ({ vp: r.viewport, passos: r.passos.length, n: r.mensagens.length, msgs: r.mensagens.slice(0, 6) })),
    cls: perf.resultados.map((r) => ({ vp: r.viewport, carga: r.clsCarga, total: r.clsTotal, shifts: r.shifts.slice(0, 5), imgs: r.imgs.length, semSizes: r.imgs.filter((i) => !i.sizes).length, semAspect: r.imgs.filter((i) => !i.aspectSquare).length, foraSemLazy: r.imgs.filter((i) => !i.noPrimeiroViewport && i.loading !== "lazy").length, prioridade: r.imgs.filter((i) => i.fetchpriority === "high" || i.loading === "eager").length })),
    texto: tx.resultados.map((r) => ({ vp: r.viewport, total: r.total, porTipo: r.porTipo, falhas: r.falhas })),
  }, null, 1))
})().catch((e) => { console.error(e); process.exit(1) })
