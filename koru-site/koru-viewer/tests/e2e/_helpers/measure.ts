import type { Locator, Page } from "@playwright/test"

/*
 * Medições do navegador usadas em vários critérios:
 * - alvos de toque < 44×44 (A11Y-01, IDV-04);
 * - focáveis visíveis (HOME-01, MUN-03, LEI-05);
 * - números visíveis fora do texto (LEI-05);
 * - rolagem horizontal (MOB-01);
 * - estilos computados (IDV-01, IDV-02).
 */

const SELETOR_INTERATIVO =
  'a[href], button, [role="button"], input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])'

export interface AlvoMedido {
  descricao: string
  largura: number
  altura: number
}

/**
 * Alvos interativos visíveis menores que `minimo` (padrão 44px).
 * - Alvos em linha dentro de texto corrido (p, li) ficam de fora (exceção
 *   inline da WCAG 2.5.8): links e os termos do glossário no meio da frase.
 * - Campo dentro de <label> mede a caixa do rótulo, que é a área clicável.
 * - Link de pular (sr-only, 1×1 até receber foco) não é alvo de toque.
 */
export async function alvosPequenos(page: Page, minimo = 44): Promise<AlvoMedido[]> {
  return page.evaluate(
    ({ seletor, minimo }) => {
      const pequenos: { descricao: string; largura: number; altura: number }[] = []
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(seletor))) {
        const r = el.getBoundingClientRect()
        const estilo = getComputedStyle(el)
        if (r.width === 0 || r.height === 0 || estilo.visibility === "hidden" || estilo.display === "none") continue
        if (r.width <= 1 && r.height <= 1) continue
        const emLinha = estilo.display === "inline" || el.tagName === "A"
        if (emLinha && el.closest("p, li") && !el.closest("nav")) continue
        const rotulo = el.tagName === "INPUT" ? el.closest("label") : null
        const caixa = rotulo ? rotulo.getBoundingClientRect() : r
        if (caixa.width < minimo || caixa.height < minimo) {
          const nome = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 60)
          pequenos.push({ descricao: `${el.tagName.toLowerCase()} "${nome}"`, largura: Math.round(caixa.width), altura: Math.round(caixa.height) })
        }
      }
      return pequenos
    },
    { seletor: SELETOR_INTERATIVO, minimo }
  )
}

/** Quantidade de elementos focáveis visíveis (opcionalmente fora de um seletor). */
export async function contarFocaveis(page: Page, opcoes: { foraDe?: string; soNoViewport?: boolean } = {}): Promise<number> {
  return page.evaluate(
    ({ seletor, foraDe, soNoViewport }) => {
      let n = 0
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(seletor))) {
        if (el.hasAttribute("disabled") || el.closest("[inert]") || el.tabIndex < 0) continue
        if (foraDe && el.closest(foraDe)) continue
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        if (getComputedStyle(el).visibility === "hidden") continue
        if (soNoViewport && (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth)) continue
        n++
      }
      return n
    },
    { seletor: SELETOR_INTERATIVO, foraDe: opcoes.foraDe ?? null, soNoViewport: opcoes.soNoViewport ?? false }
  )
}

/** Dígitos visíveis no viewport fora do seletor dado (ex.: "article"). */
export async function numerosVisiveis(page: Page, foraDe = "article"): Promise<string[]> {
  return page.evaluate((foraDe) => {
    const achados: string[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let no: Node | null
    while ((no = walker.nextNode())) {
      const texto = no.textContent ?? ""
      if (!/\d/.test(texto)) continue
      const pai = no.parentElement
      if (!pai || pai.closest(foraDe) || pai.closest("[aria-hidden='true'], script, style")) continue
      const r = pai.getBoundingClientRect()
      if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) continue
      achados.push(texto.trim())
    }
    return achados
  }, foraDe)
}

/** Excesso de rolagem horizontal em px (0 = sem overflow). */
export async function excessoHorizontal(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

/** Propriedades computadas de um elemento. */
export async function estiloComputado<K extends keyof CSSStyleDeclaration>(
  alvo: Locator,
  props: readonly K[]
): Promise<Record<K, string>> {
  return alvo.evaluate((el, props) => {
    const s = getComputedStyle(el)
    return Object.fromEntries(props.map((p) => [p, String(s[p as keyof CSSStyleDeclaration])])) as Record<string, string>
  }, props as readonly string[]) as Promise<Record<K, string>>
}

/** Nós de texto visíveis com fonte < 12px ou em itálico (IDV-02). */
export async function textosForaDaEscala(page: Page): Promise<{ pequenos: string[]; italicos: string[] }> {
  return page.evaluate(() => {
    const pequenos: string[] = []
    const italicos: string[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let no: Node | null
    while ((no = walker.nextNode())) {
      const texto = (no.textContent ?? "").trim()
      const pai = no.parentElement
      if (!texto || !pai || pai.closest(".sr-only, script, style, [aria-hidden='true']")) continue
      const r = pai.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const s = getComputedStyle(pai)
      if (parseFloat(s.fontSize) < 12) pequenos.push(`${s.fontSize} "${texto.slice(0, 40)}"`)
      if (s.fontStyle === "italic") italicos.push(texto.slice(0, 40))
    }
    return { pequenos, italicos }
  })
}
