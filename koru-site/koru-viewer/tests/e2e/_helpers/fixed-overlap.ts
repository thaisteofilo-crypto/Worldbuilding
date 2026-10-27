import type { Page } from "@playwright/test"

/*
 * Colisão de elementos fixos (MOB-02) e foco coberto (A11Y-03).
 */

export interface Caixa {
  descricao: string
  x: number
  y: number
  largura: number
  altura: number
}

/** Elementos visíveis com position fixed ou sticky. */
export async function elementosFixos(page: Page): Promise<Caixa[]> {
  return page.evaluate(() => {
    const caixas: { descricao: string; x: number; y: number; largura: number; altura: number }[] = []
    for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
      const s = getComputedStyle(el)
      if (s.position !== "fixed" && s.position !== "sticky") continue
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) === 0) continue
      // Ignora fixos aninhados em outro fixo (contados pelo ancestral).
      const pai = el.parentElement?.closest("*")
      let aninhado = false
      for (let a = pai; a && a !== document.body; a = a.parentElement) {
        const p = getComputedStyle(a).position
        if (p === "fixed" || p === "sticky") {
          aninhado = true
          break
        }
      }
      if (aninhado) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (r.bottom <= 0 || r.top >= innerHeight) continue
      const nome = el.getAttribute("data-slot") || el.getAttribute("aria-label") || el.tagName.toLowerCase()
      caixas.push({ descricao: nome, x: r.x, y: r.y, largura: r.width, altura: r.height })
    }
    return caixas
  })
}

function intersecta(a: Caixa, b: Caixa): boolean {
  return a.x < b.x + b.largura && b.x < a.x + a.largura && a.y < b.y + b.altura && b.y < a.y + a.altura
}

/** Pares de fixos que se sobrepõem (deve ser vazio). */
export async function interseccoesFixas(page: Page): Promise<[string, string][]> {
  const caixas = await elementosFixos(page)
  const pares: [string, string][] = []
  for (let i = 0; i < caixas.length; i++) {
    for (let j = i + 1; j < caixas.length; j++) {
      if (intersecta(caixas[i], caixas[j])) pares.push([caixas[i].descricao, caixas[j].descricao])
    }
  }
  return pares
}

/**
 * Fração do elemento focado coberta por outro elemento (0 a 1), amostrando
 * os 4 cantos e o centro com elementFromPoint (WCAG 2.4.11).
 */
export async function fracaoFocoCoberta(page: Page): Promise<number> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return 0
    const r = el.getBoundingClientRect()
    const pontos = [
      [r.left + 1, r.top + 1],
      [r.right - 1, r.top + 1],
      [r.left + 1, r.bottom - 1],
      [r.right - 1, r.bottom - 1],
      [r.left + r.width / 2, r.top + r.height / 2],
    ]
    let cobertos = 0
    for (const [x, y] of pontos) {
      const topo = document.elementFromPoint(x, y)
      if (topo && topo !== el && !el.contains(topo)) cobertos++
    }
    return cobertos / pontos.length
  })
}
