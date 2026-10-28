/*
 * Base compartilhada do grafismo: fundo claro, par de cores (paradasDe),
 * hash de semente, proporção normalizada e data URI. Hex vêm de
 * lib/social/cores.ts (gerado do @theme de app/globals.css, IDV-08).
 * Função pura: roda em Server Components, rotas e next/og.
 */

import { HEX } from "../social/cores"
import type { TokenCor } from "./mapa"

export type ModeloDoppler = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** Só nomeia a variante de forma usada em mapa.ts e no alt sugerido. */
export type CorDoppler =
  | "salmao-marrom"
  | "ocre"
  | "amarelo"
  | "coral"
  | "ocre-ceu"
  | "salvia-floresta"
  | "rosa"
  | "rosa-ameixa"
  | "branco"


/** Fundo do grafismo: claro, sempre (token mist-100; a classe bg-mist-100 no componente). */
export const FUNDO: string = HEX["mist-100"]

/* ─── Cor ─────────────────────────────────────────────────────────────── */

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
function lum(hex: string): number {
  const c = rgb(hex).map((x) => {
    const s = x / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
/** Razão de contraste WCAG entre dois hex. */
export function contraste(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
function mistura(a: string, b: string, t: number): string {
  const [ra, ga, ba] = rgb(a)
  const [rb, gb, bb] = rgb(b)
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0")
  return `#${c(ra, rb)}${c(ga, gb)}${c(ba, bb)}`
}

/** Contraste mínimo do topo das listras sobre o fundo claro (forma legível). */
const CONTRASTE_MIN_LISTRA = 1.25

/**
 * Par de hex do degradê [topo, base]. Quando a cor A é clara demais sobre o
 * fundo (papel, amarelo, rosa-pálido), ela anda em direção à B até as
 * listras ficarem legíveis (07, emenda: "escureça o fim do degradê").
 */
export function paradasDe(cores: readonly [TokenCor, TokenCor]): [string, string] {
  let a: string = HEX[cores[0]]
  const b: string = HEX[cores[1]]
  for (let t = 0.1; contraste(a, FUNDO) < CONTRASTE_MIN_LISTRA && t <= 1; t += 0.1) a = mistura(HEX[cores[0]], b, t)
  return [a, b]
}

/* ─── Semente ─────────────────────────────────────────────────────────── */

export function hashTexto(s: string): number {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Proporção normalizada (0,5–4, passo 0,05): limita o cache e as URLs. */
export function normalizaProporcao(r: number | undefined): number {
  if (!r || !Number.isFinite(r)) return 1
  return Math.round(Math.min(4, Math.max(0.5, r)) * 20) / 20
}

export function dataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}
