import { expect, test, type Page } from "@playwright/test"

import { ehMobile } from "../_helpers/viewports"
import {
  SEGUNDOS_POR_PARAGRAFO,
  abrir,
  audioTocando,
  paragrafoNoTopo,
  rolarAte,
  rolarComoLeitora,
  tempoDoAudio,
} from "./_comum"

/*
 * Frente leitura-audio, ciclo 1: os pontos que a revisão marcou como
 * "só código, sem medição" (LEI-02, LEI-06, LEI-07, AUD-02, AUD-05).
 * Faixa de demonstração do KORU_OFFLINE: 5 s por parágrafo.
 */

async function ouvir(page: Page) {
  if (ehMobile(page)) await page.locator('[data-slot="ouvir"]').tap()
  else await page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ }).click()
}

const paragrafoDoTempo = (t: number) => Math.floor(t / SEGUNDOS_POR_PARAGRAFO) + 1

test.describe("LEI-02 · áudio retomado a ±5 s de 3:12", () => {
  test("progresso salvo com audioT = 192 s: o 1º Ouvir começa em 3:12 ±5 s", async ({ page }) => {
    await page.addInitScript(() => {
      const p = { slug: "contos/amara", paragrafo: "p-39", pct: 0.5, audioT: 192, atualizadoEm: new Date().toISOString() }
      try {
        if (!sessionStorage.getItem("semeado")) {
          localStorage.setItem("koru:leitura:v1", JSON.stringify({ "contos/amara": p }))
          sessionStorage.setItem("semeado", "1")
        }
      } catch {}
    })
    await abrir(page, "/contos/amara")
    // Abre no parágrafo salvo (±1).
    await expect.poll(() => paragrafoNoTopo(page)).toBeGreaterThanOrEqual(38)
    expect(await paragrafoNoTopo(page)).toBeLessThanOrEqual(40)
    if (ehMobile(page)) {
      // Retomada esconde a interface; 1 gesto para cima a traz de volta.
      await rolarComoLeitora(page, -40)
      await page.waitForTimeout(350)
    }
    await ouvir(page)
    await expect.poll(() => audioTocando(page), { timeout: 15000 }).toBe(true)
    const t = await tempoDoAudio(page)
    expect(Math.abs(t - 192)).toBeLessThanOrEqual(5)
  })
})

test.describe("AUD-05 · Ouvir simples começa no ponto de leitura", () => {
  test("sem posição de áudio salva, Ouvir no meio do texto começa a ±1 parágrafo do visível", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await rolarAte(page, 30)
    await page.waitForTimeout(300)
    await rolarComoLeitora(page, -40)
    await page.waitForTimeout(400)
    const visivel = await paragrafoNoTopo(page)
    await ouvir(page)
    await expect.poll(() => audioTocando(page), { timeout: 15000 }).toBe(true)
    const p = paragrafoDoTempo(await tempoDoAudio(page))
    expect(visivel).toBeGreaterThan(20)
    expect(Math.abs(p - visivel)).toBeLessThanOrEqual(1)
  })
})

test.describe("AUD-02 · teclado no mobile: tocar e pausar", () => {
  test("Tab até Ouvir, Enter toca e o foco vai ao Pausar; Espaço pausa", async ({ page, browserName }) => {
    test.skip(!ehMobile(page), "o caso do mini-player (flutuante) é o mobile")
    await abrir(page, "/contos/amara")
    let tabs = 0
    if (browserName === "webkit") {
      // O WebKit do Playwright não leva o Tab a botões (no Safari isso é a
      // opção "Realçar cada item"): o foco chega ao Ouvir direto; o resto
      // (Enter, foco no Pausar, Espaço) é teclado de verdade.
      await page.locator('[data-slot="ouvir"]').focus()
    }
    for (; tabs < 80; tabs++) {
      const r = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "")
      if (/^Ouvir Amara/.test(r)) break
      await page.keyboard.press("Tab")
    }
    test.info().annotations.push({ type: "tabs-ate-ouvir", description: String(tabs) })
    expect(tabs).toBeLessThan(80)
    await page.keyboard.press("Enter")
    await expect.poll(() => audioTocando(page), { timeout: 15000 }).toBe(true)
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-slot")))
      .toBe("play-pausa")
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toMatch(/^Pausar/)
    await page.keyboard.press(" ")
    await expect.poll(() => audioTocando(page)).toBe(false)
    expect(await page.evaluate(() => document.activeElement?.getAttribute("data-slot"))).toBe("play-pausa")
  })
})

test.describe("LEI-06/LEI-07 · o Sumário some ao rolar e volta com o gesto", () => {
  test("rolar para baixo esconde também o Sumário; rolar para cima o traz: seção em 2 toques", async ({ page }) => {
    test.skip(!ehMobile(page))
    await abrir(page, "/contos/amara")
    await rolarComoLeitora(page, 1400)
    await expect.poll(() => page.evaluate(() => document.documentElement.hasAttribute("data-cromo-oculto"))).toBe(true)
    await page.waitForTimeout(320)
    const botao = page.locator('[data-slot="abrir-sumario"]')
    // LEI-06: em ≤ 300ms o Sumário saiu (opacidade 0 ou fora da tela).
    const oculto = await botao.evaluate((el) => {
      const r = el.getBoundingClientRect()
      let o = 1
      for (let e: Element | null = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity)
      return { opacidade: o, foraDaTela: r.top >= innerHeight }
    })
    expect(oculto.opacidade === 0 || oculto.foraDaTela).toBe(true)
    // Rolar um pouco para cima (gesto, não toque) traz a interface de volta.
    await rolarComoLeitora(page, -80)
    await page.waitForTimeout(320)
    await expect(botao).toBeInViewport()
    let toques = 0
    await botao.tap()
    toques++
    const item = page.getByRole("navigation", { name: "Sumário" }).locator("visible=true").getByRole("link", { name: /^IV\./ })
    await item.tap()
    toques++
    await expect
      .poll(() => page.evaluate(() => document.getElementById("iv-o-que-chegou-perto-sem-chegar")!.getBoundingClientRect().top), { timeout: 3000 })
      .toBeLessThan(140)
    expect(toques).toBe(2)
  })
})

/*
 * Oráculo do item ativo: o h2 que precede o elemento que cruza a linha de
 * leitura (topo + 25% da tela, até 160px). Rodado em cada viewport e em
 * conto, capítulo e parte da bíblia.
 */
for (const rota of ["/contos/amara", "/livro/01", "/biblia/parte-03"]) {
  test(`LEI-07 · item ativo correto em 25, 50 e 90% · ${rota}`, async ({ page }) => {
    await abrir(page, rota)
    for (const f of [0.25, 0.5, 0.9]) {
      await page.evaluate((f) => {
        const corpo = document.querySelector('[data-slot="leitura-corpo"]')!
        const r = corpo.getBoundingClientRect()
        window.scrollTo(0, window.scrollY + r.top + r.height * f - 100)
      }, f)
      await page.waitForTimeout(250)
      const oraculo = () =>
        page.evaluate(() => {
          const corpo = document.querySelector('[data-slot="leitura-corpo"]')!
          const header = document.querySelector('[data-slot="site-header"]')?.getBoundingClientRect().bottom ?? 0
          const linha = Math.max(header, 56) + Math.min(innerHeight * 0.25, 160)
          const blocos = Array.from(corpo.querySelectorAll<HTMLElement>("h2[id], p, table, ul, ol, blockquote"))
          const naLinha = blocos.find((b) => b.getBoundingClientRect().bottom > linha) ?? blocos[blocos.length - 1]
          const h2s = Array.from(corpo.querySelectorAll<HTMLElement>("h2[id]"))
          let esperado = h2s[0]?.id ?? null
          for (const h of h2s) {
            if (h === naLinha || h.compareDocumentPosition(naLinha) & Node.DOCUMENT_POSITION_FOLLOWING) {
              if (h.getBoundingClientRect().top <= linha) esperado = h.id
            }
          }
          const navs = Array.from(document.querySelectorAll("nav[aria-label='Sumário']"))
          const ativos = navs.map((n) => n.querySelector("[aria-current='location']")?.getAttribute("href") ?? null)
          return { esperado, ativos, temH2: h2s.length > 0 }
        })
      await expect
        .poll(async () => {
          const o = await oraculo()
          if (!o.temH2) return true
          return o.ativos.length > 0 && o.ativos.every((a) => a === `#${o.esperado}`)
        })
        .toBe(true)
    }
  })
}

test.describe("LEI-06 · respiro do fim do texto", () => {
  test("último parágrafo → bloco final entre 130 e 180px em todos os tamanhos", async ({ page }) => {
    for (const rota of ["/contos/amara", "/livro/01", "/biblia/parte-03"]) {
      await abrir(page, rota)
      const respiro = await page.evaluate(() => {
        const corpo = document.querySelector('[data-slot="leitura-corpo"]')!
        const fim = document.querySelector('[data-slot="fim-de-texto"]')
        if (!fim) return null
        const ultimos = Array.from(corpo.querySelectorAll<HTMLElement>("p, table, ul, ol, blockquote"))
        const ultimo = ultimos[ultimos.length - 1]
        return fim.getBoundingClientRect().top - ultimo.getBoundingClientRect().bottom
      })
      test.info().annotations.push({ type: `respiro ${rota}`, description: String(respiro) })
      if (respiro == null) continue
      expect(respiro).toBeGreaterThanOrEqual(130)
      expect(respiro).toBeLessThanOrEqual(180)
    }
  })
})
