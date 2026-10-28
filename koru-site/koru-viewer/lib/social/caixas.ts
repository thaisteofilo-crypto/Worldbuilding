/*
 * Geometria do cartaz social (SOC-01): onde ficam o grafismo e o texto em
 * cada formato. Módulo puro, sem "server-only", para o teste e2e
 * (tests/e2e/social/pecas.spec.ts) importar sem puxar o grão nem o next/og.
 */

import type { FormatoPeca } from "./peca"

const DIM: Record<FormatoPeca, readonly [number, number]> = { feed: [1080, 1350], story: [1080, 1920], og: [1200, 630] }

/** Zonas seguras do story (SOC-01). */
export const ZONA_STORY = { topo: 250, base: 250, lateral: 120 } as const

export interface Area {
  x: number
  y: number
  w: number
  h: number
}

export interface Caixas {
  grafismo: Area
  texto: { x: number; y: number; largura: number; altura: number }
}

export function caixasDoCartaz(formato: FormatoPeca): Caixas {
  const [W, H] = DIM[formato]
  if (formato === "og") {
    // OG: grafismo à esquerda, altura toda e sangrando as bordas; texto à direita.
    const w = Math.round(W * 0.44)
    const x0 = w + 48
    return { grafismo: { x: 0, y: 0, w, h: H }, texto: { x: x0, y: 48, largura: W - x0 - 48, altura: H - 96 } }
  }
  if (formato === "story") {
    // story: o grafismo é um bloco de largura total no alto; o texto fica na zona segura
    const { base, lateral } = ZONA_STORY
    const h = 1100
    const y0 = h + 56
    return {
      grafismo: { x: 0, y: 0, w: W, h },
      // 16px de respiro (embaixo e nas laterais): o contorno dos círculos
      // nunca encosta na borda da zona segura de 120px
      texto: { x: lateral + 16, y: y0, largura: W - lateral * 2 - 32, altura: H - base - y0 - 16 },
    }
  }
  // feed 1080×1350: grafismo de largura total no alto, texto embaixo com margem de 68px (SOC-01)
  const h = 700
  const pad = 68
  const y0 = h + 48
  return {
    grafismo: { x: 0, y: 0, w: W, h },
    texto: { x: pad, y: y0, largura: W - pad * 2, altura: H - y0 - pad },
  }
}
