// R6 rodada 2 (E2): controles da leitura em 390 e 1440.
// - PAR-01: leitura retomada (por "Continuar" na home e ao reabrir com #p-N): cabeçalho e caixa à vista;
//   T4 (Ouvir), T5 (Aa → A+) e T7 (Sumário → item) contados em toques.
// - BP-01/A11Y-12: Tabs até "Sumário" a partir do topo.
// - PAR-06/HIE-02: grupos do sumário (≤ 7 por grupo, rótulo, razão de espaço ≥ 2×).
// - CTL-02/BP-03: CLS com tamanho de letra salvo (135%).
// Uso: BASE=http://localhost:3000 node scripts/r6/e2-verificar-controles.mjs
import { chromium } from "playwright"
import { mkdirSync, writeFileSync } from "node:fs"

const base = process.env.BASE ?? "http://localhost:3000"
const out = "../ux/evidencias/R6/PAR-01/e2-r2"
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: "chrome" })
const res = []
const falhas = []
const ok = (cond, msg) => { if (!cond) falhas.push(msg); return cond }

async function abrir(p, rota) {
  await p.goto(base + rota, { waitUntil: "load", timeout: 240000 })
  await p.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {})
  await p.waitForTimeout(900)
}

const estadoCromo = (p) => p.evaluate(() => {
  const caixa = document.querySelector('[data-slot="controles-leitura"]')
  const header = document.querySelector('[data-slot="site-header"]')
  const r = caixa?.getBoundingClientRect()
  const csC = caixa && getComputedStyle(caixa)
  return {
    scrollY: Math.round(scrollY),
    htmlOculto: document.documentElement.hasAttribute("data-cromo-oculto"),
    headerOculto: header?.hasAttribute("data-oculto") ?? null,
    caixaVisivel: Boolean(caixa && csC.opacity !== "0" && r.bottom <= innerHeight && r.top >= 0 && !caixa.inert),
  }
})

for (const w of [390, 1440]) {
  const vp = { width: w, height: w === 390 ? 844 : 900 }

  // ── PAR-01: retomada por "Continuar" (home) e ao reabrir (#p-40) ──
  for (const modo of ["continuar", "reabrir"]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: w === 390, isMobile: w === 390 })
    await ctx.addInitScript(() => localStorage.setItem("koru:progresso:contos/amara", JSON.stringify({ slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })))
    const p = await ctx.newPage()
    if (modo === "continuar") {
      await abrir(p, "/")
      const link = p.getByRole("link", { name: /^Continuar/ }).first()
      if (await link.count()) { await link.click(); await p.waitForURL(/\/contos\/amara/, { timeout: 120000 }) } else { await abrir(p, "/contos/amara#p-40") }
    } else {
      await abrir(p, "/contos/amara#p-40")
    }
    await p.waitForTimeout(2500)
    const e = await estadoCromo(p)
    await p.screenshot({ path: `${out}/retomada-${modo}-${w}.png` })
    ok(e.scrollY > 500 && e.caixaVisivel && !e.htmlOculto && !e.headerOculto, `PAR-01 retomada ${modo} ${w}: ${JSON.stringify(e)}`)
    // T4: 1 toque em Ouvir (ou "Áudio em breve").
    const ouvir = p.locator('[data-controle="ouvir"]')
    const t4 = (await ouvir.isVisible()) ? 1 : 2
    // T5: Aa + A+ = 2.
    let t5 = 0
    const aa = p.locator('[data-controle="tamanho"]')
    if (await aa.isVisible()) { await aa.click(); t5++; await p.getByRole("button", { name: "Aumentar a letra" }).click(); t5++ } else t5 = 99
    await p.keyboard.press("Escape"); t5 // Esc fecha, não conta para a tarefa
    await p.waitForTimeout(300)
    // T7: Sumário + item = 2.
    let t7 = 0
    const sum = p.locator('[data-controle="sumario"]')
    if (await sum.isVisible()) { await sum.click(); t7++; await p.locator('[role=dialog] [data-slot="sumario"] a').nth(1).click(); t7++ } else t7 = 99
    res.push({ w, modo, ...e, T4: t4, T5: t5, T7: t7 })
    ok(t4 <= 1 && t5 <= 2 && t7 <= 2, `toques ${modo} ${w}: T4 ${t4} T5 ${t5} T7 ${t7}`)
    // (Rolar para baixo pela leitora ainda recolhe: scripts/r6/e2-sonda-rolar.mjs.)
    await ctx.close()
  }

  // ── Tabs até "Sumário" e grupos do sumário ──
  for (const rota of ["/livro/01", "/biblia/parte-03", "/contos/oruku", "/mundo"]) {
    const p = await b.newPage({ viewport: vp })
    await abrir(p, rota)
    let passos = 0
    for (let i = 1; i <= 60; i++) {
      await p.keyboard.press("Tab")
      const nome = await p.evaluate(() => document.activeElement?.textContent?.trim() ?? "")
      if (nome.startsWith("Sumário") && (await p.evaluate(() => document.activeElement?.getAttribute("data-controle"))) === "sumario") { passos = i; break }
    }
    ok(passos > 0 && passos <= 20, `Tab até Sumário ${rota} ${w}: ${passos || "> 60"}`)
    await p.keyboard.press("Enter")
    await p.waitForTimeout(700)
    const g = await p.evaluate(() => {
      const nav = document.querySelector('[role=dialog] [data-slot="sumario"]')
      if (!nav) return null
      const listas = [...nav.querySelectorAll("ol")].filter((ol) => !ol.parentElement.closest("ol"))
      const grupos = [...nav.querySelectorAll('[data-slot="sumario-grupo"]')].map((gr) => {
        const rot = gr.querySelector("p")
        const ol = gr.querySelector("ol")
        return { rotulo: rot?.textContent, itens: ol.children.length, rotuloParaLista: Math.round(ol.getBoundingClientRect().top - rot.getBoundingClientRect().bottom) }
      })
      const caixas = [...nav.querySelectorAll('[data-slot="sumario-grupo"]')].map((x) => x.getBoundingClientRect())
      const entre = caixas.slice(1).map((r, i) => Math.round(r.top - caixas[i].bottom))
      return { listasTopo: listas.map((ol) => ol.children.length), grupos, entreGrupos: entre, focoDentro: nav.closest("[role=dialog]").contains(document.activeElement) }
    })
    await p.screenshot({ path: `${out}/sumario-${rota.replaceAll("/", "_")}-${w}.png` })
    const maior = Math.max(...(g?.listasTopo ?? [0]))
    ok(maior <= 7, `PAR-06 ${rota} ${w}: lista com ${maior} itens`)
    if (g?.grupos.length > 1) {
      const interno = Math.max(...g.grupos.map((x) => x.rotuloParaLista))
      const entre = Math.min(...g.entreGrupos)
      ok(entre >= 2 * interno && g.grupos.every((x) => x.rotulo), `HIE-02 ${rota} ${w}: interno ${interno} entre ${entre}`)
    }
    res.push({ w, rota, tabsAteSumario: passos, sumario: g })
    await p.close()
  }

  // ── CTL-02 / BP-03: CLS com tamanho salvo (135%) ──
  for (const rota of ["/livro/01", "/contos/amara", "/biblia/parte-01", "/mundo"]) {
    const ctx = await b.newContext({ viewport: vp })
    await ctx.addInitScript(() => {
      localStorage.setItem("koru:texto", "4")
      window.__cls = 0
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: "layout-shift", buffered: true })
    })
    const p = await ctx.newPage()
    const erros = []
    p.on("console", (m) => { if (m.type() === "error") erros.push(m.text().slice(0, 160)) })
    await abrir(p, rota)
    await p.waitForTimeout(1500)
    const m = await p.evaluate(() => {
      const corpo = document.querySelector('[data-slot="leitura-corpo"]')
      return { cls: Number(window.__cls.toFixed(4)), escala: corpo && getComputedStyle(corpo).getPropertyValue("--escala").trim(), fonte: corpo && getComputedStyle(corpo.querySelector("p")).fontSize }
    })
    ok(m.cls <= 0.02 && m.escala === "1.35", `CTL-02 CLS ${rota} ${w}: ${JSON.stringify(m)}`)
    ok(erros.length === 0, `console.error ${rota} ${w}: ${erros.join(" | ")}`)
    res.push({ w, rota, tamanhoSalvo: "135%", ...m, consoleErrors: erros })
    await ctx.close()
  }
}
await b.close()
writeFileSync(`${out}/e2-verificar-controles.json`, JSON.stringify({ data: new Date().toISOString(), rodada: "R6 rodada 2 E2", base, res, falhas }, null, 1))
for (const r of res) console.log(JSON.stringify(r))
console.log(falhas.length ? `FALHAS (${falhas.length}):\n- ${falhas.join("\n- ")}` : "OK: todas as condições atendidas")
