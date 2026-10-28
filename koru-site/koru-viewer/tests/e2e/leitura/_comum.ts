import { expect, type Page } from "@playwright/test"

import { CATALOGO } from "../../../lib/navigation"

/*
 * Utilidades dos testes da leitura (P2).
 * Textos de leitura da P2: capítulos, epílogo e contos (a bíblia é da P3,
 * que reaproveita a mesma LeituraShell).
 */

export const TEXTOS_P2 = [...CATALOGO.livro, ...CATALOGO.contos].map((o) => ({ slug: o.slug, href: o.href }))

/** Textos com faixa de demonstração no modo KORU_OFFLINE (lib/audio/faixa.ts). */
export const COM_AUDIO_DEMO = ["/contos/amara", "/contos/oruku", "/livro/01", "/livro/02"]
export const SEM_AUDIO = "/contos/beku"
export const SEGUNDOS_POR_PARAGRAFO = 5

export const CORPO = '[data-slot="leitura-corpo"]'

export async function abrir(page: Page, href: string) {
  await page.goto(href, { waitUntil: "domcontentloaded" })
  await expect(page.locator(CORPO)).toBeVisible()
  // Espera a hidratação: o observador marca a moldura no <html>.
  await expect.poll(() => page.evaluate(() => document.documentElement.className)).toMatch(/cromo/)
  // Medidas em lh/em: espera as fontes (a de leitura pode chegar tarde).
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

/** Índice (1-based) do parágrafo no topo da tela, logo abaixo do cabeçalho. */
export async function paragrafoNoTopo(page: Page): Promise<number> {
  return page.evaluate(() => {
    const header = document.querySelector('[data-slot="site-header"]')?.getBoundingClientRect()
    const topo = Math.max(0, header?.bottom ?? 0)
    for (const p of Array.from(document.querySelectorAll<HTMLElement>('[data-slot="leitura-corpo"] p[id^="p-"]'))) {
      const r = p.getBoundingClientRect()
      if (r.bottom > topo + 4) return Number(p.id.slice(2))
    }
    return -1
  })
}

/** Rola a janela até o parágrafo p-N ficar no topo. */
export async function rolarAte(page: Page, n: number) {
  await page.evaluate((n) => document.getElementById(`p-${n}`)?.scrollIntoView({ block: "start" }), n)
}

/** Focáveis visíveis fora do corpo do texto e do bloco final (LEI-05). */
export async function controlesForaDoTexto(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const seletor = 'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])'
    const nomes: string[] = []
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(seletor))) {
      if (el.closest('[data-slot="leitura-corpo"], [data-slot="fim-de-texto"], [inert]')) continue
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      if (r.width < 2 || r.height < 2 || s.visibility === "hidden" || s.display === "none") continue
      if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue
      nomes.push((el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40))
    }
    return nomes
  })
}

/** Instala o contador de play() antes de qualquer script (AUD-02). */
export async function instrumentarPlay(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __plays: { gesto: boolean }[] }
    w.__plays = []
    const original = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      w.__plays.push({ gesto: navigator.userActivation?.isActive ?? true })
      return original.call(this)
    }
  })
}

export async function audioTocando(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const a = document.querySelector("audio")
    return Boolean(a && !a.paused)
  })
}

export async function tempoDoAudio(page: Page): Promise<number> {
  return page.evaluate(() => document.querySelector("audio")?.currentTime ?? 0)
}

/**
 * Interseções entre fixos (MOB-02), sem contar o painel lateral quando ele
 * já foi solto pelo contêiner e rola com o texto por baixo do cabeçalho
 * (comportamento normal de sticky: ali ele é conteúdo, não um fixo).
 */
export async function colisoesDeFixos(page: Page): Promise<[string, string][]> {
  const { interseccoesFixas } = await import("../_helpers/fixed-overlap")
  const solto = await page.evaluate(() => {
    const painel = document.querySelector('[data-slot="painel-leitura"]')
    if (!painel) return false
    return painel.getBoundingClientRect().top < 56 + 21 - 1
  })
  return (await interseccoesFixas(page)).filter(
    ([a, b]) => !(solto && (a === "painel-leitura" || b === "painel-leitura"))
  )
}

/** Rola como a leitora: roda do mouse no desktop, arrasto (touchmove) no mobile. */
export async function rolarComoLeitora(page: Page, dy: number) {
  try {
    await page.mouse.move(200, 400)
    await page.mouse.wheel(0, dy)
  } catch {
    // WebKit mobile do Playwright não tem roda: rola e emite o touchmove do gesto.
    await page.evaluate((dy) => {
      window.dispatchEvent(new Event("touchmove"))
      window.scrollBy(0, dy)
    }, dy)
  }
}
