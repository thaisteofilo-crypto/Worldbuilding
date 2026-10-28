/*
 * Capturas de evidência da P4 (NAV-01, MUN-06, HEU-02) em 390×844 e 1440×900.
 * Uso: BASE=http://localhost:3104 OUT=<pasta evidencias> node tests/e2e/navegacao/evidencias.mjs
 */
import { chromium } from "@playwright/test"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3104"
const OUT = process.env.OUT ?? "evidencias"
const espera = (ms) => new Promise((r) => setTimeout(r, ms))

async function salvar(page, id, nome, full = false) {
  const dir = path.join(OUT, id)
  fs.mkdirSync(dir, { recursive: true })
  await page.screenshot({ path: path.join(dir, `${nome}.png`), fullPage: full })
}

const browser = await chromium.launch()
const relatorio = {}

// ── Mobile 390 ─────────────────────────────────────────────
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  const page = await ctx.newPage()

  await page.goto(`${BASE}/galeria`, { waitUntil: "networkidle" })
  await salvar(page, "NAV-01", "390-header-padrao")
  await page.locator("header button").first().tap()
  await espera(500)
  await salvar(page, "NAV-01", "390-menu-aberto")
  relatorio.menu390 = await page.evaluate(() => {
    const d = document.querySelector("[role=dialog]")
    return {
      itens: [...d.querySelectorAll("nav a")].map((a) => a.textContent),
      grupos: d.querySelectorAll("nav [role=group]").length,
      fundo: getComputedStyle(d).backgroundColor,
      raio: getComputedStyle(d).borderTopLeftRadius,
      atual: d.querySelector("[aria-current=page]")?.textContent,
      focoDentro: d.contains(document.activeElement),
    }
  })
  await page.keyboard.press("Escape")
  await espera(400)

  // Tarefa 12 a partir de uma leitura: menu (1) → campo (2) → resultado (3)
  await page.goto(`${BASE}/livro/01`, { waitUntil: "networkidle" })
  await salvar(page, "NAV-01", "390-header-compacto")
  let toques = 0
  await page.locator("header button").first().tap(); toques++
  await espera(400)
  await page.getByRole("combobox").tap(); toques++
  await page.getByRole("combobox").fill("bomi veh")
  await page.getByRole("option", { name: /Bomi Veh/ }).first().waitFor()
  await espera(300)
  await salvar(page, "MUN-06", "390-busca-resultados")
  const campo = await page.getByRole("combobox").boundingBox()
  await page.getByRole("option", { name: /Bomi Veh/ }).first().tap(); toques++
  await page.waitForURL(/glossario-de-koru/)
  relatorio.tarefa12_390 = { toques, url: page.url(), campoTopo: campo?.y }

  // Estado vazio
  await page.locator("header button").first().tap()
  await espera(400)
  await page.getByRole("combobox").tap()
  await page.getByRole("combobox").fill("xyzzq")
  await page.getByText(/Nada encontrado para/).waitFor()
  await salvar(page, "MUN-06", "390-busca-vazia")
  await page.keyboard.press("Escape")

  for (const [rota, nome] of [["/rota-que-nao-existe", "390-404"], ["/manutencao", "390-manutencao"], ["/entrar", "390-entrar"]]) {
    await page.goto(`${BASE}${rota}`, { waitUntil: "networkidle" })
    await salvar(page, rota === "/entrar" ? "A11Y-09" : "HEU-02", nome, true)
  }
  relatorio.overflow390 = {}
  for (const rota of ["/", "/galeria", "/livro/01", "/entrar", "/manutencao", "/nao-existe"]) {
    for (const w of [320, 390]) {
      await page.setViewportSize({ width: w, height: 700 })
      await page.goto(`${BASE}${rota}`, { waitUntil: "networkidle" })
      relatorio.overflow390[`${rota}@${w}`] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    }
  }
  await ctx.close()
}

// ── Desktop 1440 ───────────────────────────────────────────
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(`${BASE}/galeria`, { waitUntil: "networkidle" })
  await salvar(page, "NAV-01", "1440-header-padrao")
  relatorio.header1440 = await page.evaluate(() => {
    const h = document.querySelector("header")
    const nav = h.querySelector("nav[aria-label=Principal]")
    return {
      altura: h.getBoundingClientRect().height,
      portas: [...nav.querySelectorAll("a")].map((a) => `${a.textContent}${a.getAttribute("aria-current") ? "*" : ""}`),
      italico: [...h.querySelectorAll("a")].some((a) => getComputedStyle(a).fontStyle === "italic"),
    }
  })
  // Tarefa 12 no desktop: "/" (tecla) → digitar → clicar no resultado
  let toques = 0
  await page.keyboard.press("/"); toques++
  await page.getByRole("combobox").fill("bomi veh")
  await page.getByRole("option", { name: /Bomi Veh/ }).first().waitFor()
  await espera(300)
  await salvar(page, "MUN-06", "1440-busca-resultados")
  await page.getByRole("option", { name: /Bomi Veh/ }).first().click(); toques++
  await page.waitForURL(/glossario-de-koru/)
  relatorio.tarefa12_1440 = { toques, url: page.url() }

  await page.goto(`${BASE}/livro/01`, { waitUntil: "networkidle" })
  await salvar(page, "NAV-01", "1440-header-compacto")
  await page.locator("header button").first().click()
  await espera(500)
  await salvar(page, "NAV-01", "1440-menu-compacto")
  await page.keyboard.press("Escape")

  for (const [rota, nome, id] of [["/rota-que-nao-existe", "1440-404", "HEU-02"], ["/manutencao", "1440-manutencao", "HEU-02"], ["/entrar", "1440-entrar", "A11Y-09"]]) {
    await page.goto(`${BASE}${rota}`, { waitUntil: "networkidle" })
    await salvar(page, id, nome, true)
  }

  // Latência de /api/search: 50 consultas
  const termos = ["bomi", "amara", "luz", "akwu", "temiku", "chifres", "ariku", "oruku", "teto", "memoria"]
  const tempos = []
  for (let i = 0; i < 50; i++) {
    const q = termos[i % termos.length] + (i >= 10 ? " " + termos[(i * 3) % termos.length].slice(0, 3) : "")
    const t0 = Date.now()
    await page.request.get(`${BASE}/api/search?q=${encodeURIComponent(q)}`)
    tempos.push(Date.now() - t0)
  }
  tempos.sort((a, b) => a - b)
  relatorio.latencia = { p50: tempos[24], p95: tempos[47], max: tempos[49] }
  await ctx.close()
}

await browser.close()
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, "MUN-06", "medicoes-p4.json"), JSON.stringify(relatorio, null, 2))
console.log(JSON.stringify(relatorio, null, 2))
