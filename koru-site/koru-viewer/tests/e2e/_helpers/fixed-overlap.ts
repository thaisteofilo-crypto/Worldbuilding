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
 * Fração do elemento focado coberta por um elemento fixo ou sticky (0 a 1),
 * amostrando 4 pontos internos e o centro com elementFromPoint (WCAG 2.4.11).
 * Os pontos ficam a 25% das bordas: cantos arredondados (pílulas) não contam
 * como cobertura, e só cobre quem está num contêiner fixed/sticky que não
 * contém o foco (cabeçalho, mini-player, flutuantes).
 */
export async function fracaoFocoCoberta(page: Page): Promise<number> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return 0
    const r = el.getBoundingClientRect()
    const dx = r.width / 4
    const dy = r.height / 4
    const pontos = [
      [r.left + dx, r.top + dy],
      [r.right - dx, r.top + dy],
      [r.left + dx, r.bottom - dy],
      [r.right - dx, r.bottom - dy],
      [r.left + r.width / 2, r.top + r.height / 2],
    ]
    const fixoDe = (n: Element | null): Element | null => {
      for (let a = n; a && a !== document.body; a = a.parentElement) {
        const p = getComputedStyle(a).position
        if (p === "fixed" || p === "sticky") return a
      }
      return null
    }
    let cobertos = 0
    for (const [x, y] of pontos) {
      const topo = document.elementFromPoint(x, y)
      if (!topo || topo === el || el.contains(topo)) continue
      const fixo = fixoDe(topo)
      if (fixo && !fixo.contains(el)) cobertos++
    }
    return cobertos / pontos.length
  })
}
