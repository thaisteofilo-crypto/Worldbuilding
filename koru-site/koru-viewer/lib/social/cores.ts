/*
 * Cores das peças sociais (P7, SOC-01).
 *
 * `next/og` (Satori + resvg) não resolve `var(--color-*)`, então as peças
 * precisam do hex. Os valores abaixo são cópia exata de app/globals.css
 * (@theme); tests/e2e/social/cores.spec.ts falha se divergirem.
 * Também guarda o nome legível de cada cor, usado no texto alternativo.
 */

export const HEX = {
  paper: "#f9f9f7",
  ink: "#000000",
  "ink-soft": "#1c1c1c",
  "mist-50": "#f0f3ee",
  "mist-100": "#edf0e9",
  "mist-200": "#d2ddd2",
  chip: "#d0d3ce",
  white: "#ffffff",
  coral: "#e06861",
  pinho: "#578e80",
  azul: "#5491c9",
  amarelo: "#f7eb8b",
  rosa: "#da6580",
  laranja: "#e48365",
  petroleo: "#67acb8",
  "rosa-palido": "#edd3e0",
  "cinza-claro": "#d6d6d6",
  oru: "#e8b64c",
  temu: "#b7a6e0",
  bomi: "#c9b8f2",
  solido: "#4a4458",
  cinza: "#a7a6a9",
  azulfrio: "#8fc3e6",
} as const

export type TokenCor = keyof typeof HEX

const NOME: Record<TokenCor, string> = {
  paper: "papel",
  ink: "preto",
  "ink-soft": "grafite",
  "mist-50": "verde-cinza claro",
  "mist-100": "verde-cinza claro",
  "mist-200": "verde-cinza",
  chip: "cinza",
  white: "branco",
  coral: "coral",
  pinho: "verde-pinho",
  azul: "azul",
  amarelo: "amarelo-claro",
  rosa: "rosa",
  laranja: "laranja",
  petroleo: "azul-petróleo",
  "rosa-palido": "rosa-pálido",
  "cinza-claro": "cinza-claro",
  oru: "dourado",
  temu: "lilás-frio",
  bomi: "lilás",
  solido: "ameixa-escuro",
  cinza: "cinza",
  azulfrio: "azul-frio",
}

/** "var(--color-azulfrio)" → "azulfrio" (ou null se não for token conhecido). */
export function tokenDe(valor: string): TokenCor | null {
  const m = /^var\(--color-([a-z0-9-]+)\)$/.exec(valor.trim())
  const t = m?.[1]
  return t && t in HEX ? (t as TokenCor) : null
}

/** Resolve um token `var(--color-*)` (ou hex) para hex. */
export function hexDe(valor: string): string {
  const t = tokenDe(valor)
  if (t) return HEX[t]
  return /^#[0-9a-f]{3,8}$/i.test(valor) ? valor : HEX.paper
}

/** Nome legível da cor para o texto alternativo. */
export function nomeDaCor(valor: string): string {
  const t = tokenDe(valor)
  return t ? NOME[t] : "neutra"
}
