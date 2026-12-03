// R6 CTL-01/CTL-02 (E2): caixa de controles em 320/390/768/1024/1440 (cabe, sem sobreposição com a borda),
// axe-core com o popover "Aa" e o sheet "Sumário" abertos, e o estado do "Ouvir" ao tocar.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/CTL-01 node scripts/r6/ctl02-caixa-axe-larguras.mjs
import { chromium } from "playwright"
import AxeBuilder from "@axe-core/playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/CTL-01"
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: "chrome" })
const rel = { data: new Date().toISOString(), rodada: "R6", larguras: {}, axe: {}, ouvir: {} }
const falhas = []
const ir = async (p, url) => {
  await p.goto(base + url, { waitUntil: "load", timeout: 90000 })
  await p.waitForSelector('[data-slot="controles-leitura"]', { timeout: 60000 })
  await p.waitForTimeout(700)
}

// 1. Larguras
// livro (com faixa: "Ouvir") e mundo (sem faixa: "Áudio em breve", o rótulo mais largo)
for (const [w, url] of [320, 390, 768, 1024, 1440].flatMap((w) => [[w, "/livro/01"], [w, "/mundo"]])) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } })
  await ir(p, url)
  const m = await p.evaluate(() => {
    const c = document.querySelector('[data-slot="controles-leitura"]').getBoundingClientRect()
    const botoes = [...document.querySelectorAll('[data-slot="controles-leitura"] [data-controle]')].map((e) => {
      const r = e.getBoundingClientRect()
      return { c: e.getAttribute("data-controle"), w: Math.round(r.width), h: Math.round(r.height), quebra: e.scrollWidth > e.clientWidth + 1 }
    })
    const corpo = document.querySelector('[data-slot="leitura-corpo"]').getBoundingClientRect()
    return {
      esquerda: Math.round(c.left),
      direita: Math.round(innerWidth - c.right),
      altura: Math.round(c.height),
      desvioCentroColuna: Math.round(c.left + c.width / 2 - (corpo.left + corpo.width / 2)),
      rolagemHorizontal: document.documentElement.scrollWidth > innerWidth,
      botoes,
    }
  })
  rel.larguras[`${w}${url}`] = m
  if (m.esquerda < 8 || m.direita < 8) falhas.push(`${w}${url}: caixa encosta na borda (${m.esquerda}/${m.direita})`)
  if (m.altura > 56) falhas.push(`${w}${url}: caixa quebrou em 2 linhas (${m.altura}px)`)
  if (Math.abs(m.desvioCentroColuna) > 2) falhas.push(`${w}${url}: caixa fora do centro da coluna (${m.desvioCentroColuna}px)`)
  if (m.botoes.some((x) => x.h < 44 || x.w < 44 || x.quebra)) falhas.push(`${w}${url}: botão < 44px ou cortado ${JSON.stringify(m.botoes)}`)
  if (m.rolagemHorizontal) falhas.push(`${w}${url}: rolagem horizontal`)
  await p.screenshot({ path: path.join(out, `caixa-${w}${url.replace(/\//g, "-")}.png`), clip: { x: 0, y: 800 - 90, width: w, height: 90 } }).catch(() => {})
  await p.close()
}

// 2. axe com overlays abertos, nas 2 larguras e nos 4 tipos
const rotas = { livro: "/livro/01", conto: "/contos/amara", biblia: "/biblia/parte-01", mundo: "/mundo" }
for (const [w, h] of [
  [390, 844],
  [1440, 900],
]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const [tipo, url] of Object.entries(rotas)) {
    await ir(p, url)
    const estados = {}
    const rodar = async (nome) => {
      const r = await new AxeBuilder({ page: p }).include('[data-slot="controles-leitura"]').include("[role=dialog]").analyze()
      const graves = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
      estados[nome] = graves.map((v) => `${v.id} (${v.nodes.length})`)
      if (graves.length) falhas.push(`${w} ${tipo} ${nome}: axe ${estados[nome].join(", ")}`)
    }
    await rodar("fechado")
    await p.locator('[data-controle="tamanho"]').click()
    await p.waitForSelector('[data-slot="popover-tamanho"]')
    await p.waitForTimeout(300)
    if (tipo === "conto") await p.screenshot({ path: path.join(out, `popover-tamanho-${w}.png`) })
    await rodar("tamanho-aberto")
    await p.keyboard.press("Escape")
    await p.waitForTimeout(300)
    await p.locator('[data-controle="sumario"]').click()
    await p.waitForSelector("[role=dialog]")
    await p.waitForTimeout(500)
    await rodar("sumario-aberto")
    await p.keyboard.press("Escape")
    await p.waitForTimeout(300)
    rel.axe[`${w}-${tipo}`] = estados
  }

  // 3. "Ouvir": 1 toque muda o estado e o anuncia (livro tem faixa de exemplo)
  await ir(p, "/livro/01")
  const antes = await p.locator('[data-controle="ouvir"]').getAttribute("aria-label")
  await p.locator('[data-controle="ouvir"]').click()
  await p
    .waitForFunction(() => (document.querySelector('[data-slot="estado-audio"]')?.textContent ?? "") !== "", null, { timeout: 15000 })
    .catch(() => {})
  await p.waitForTimeout(1500)
  const depois = await p.evaluate(() => ({
    rotulo: document.querySelector('[data-controle="ouvir"]')?.getAttribute("aria-label"),
    anuncio: document.querySelector('[data-slot="estado-audio"]')?.textContent,
    caixaAcimaDoPlayer: (() => {
      const c = document.querySelector('[data-slot="controles-leitura"]')?.getBoundingClientRect()
      const m = document.querySelector('[data-slot="mini-player"]')?.getBoundingClientRect()
      return !m || !c || c.bottom <= m.top + 1
    })(),
    playNoMini: !!document.querySelector('[data-slot="mini-player"] [data-slot="play-pausa"]'),
  }))
  rel.ouvir[w] = { antes, ...depois }
  if (!depois.anuncio) falhas.push(`${w}: Ouvir não anunciou estado`)
  if (!depois.caixaAcimaDoPlayer) falhas.push(`${w}: caixa sobreposta ao mini-player`)
  if (depois.playNoMini) falhas.push(`${w}: play/pausa duplicado no mini-player`)
  await p.screenshot({ path: path.join(out, `ouvindo-${w}.png`) })
  await ctx.close()
}

rel.falhas = falhas
fs.writeFileSync(path.join(out, "caixa-axe-larguras.json"), JSON.stringify(rel, null, 2))
await b.close()
console.log(JSON.stringify({ falhas, larguras: rel.larguras, ouvir: rel.ouvir }, null, 1))
process.exit(falhas.length ? 1 : 0)
