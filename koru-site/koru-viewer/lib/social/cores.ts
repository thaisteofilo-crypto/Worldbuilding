/*
 * Cores das peças sociais (P7, SOC-01).
 *
 * `next/og` (Satori + resvg) não resolve `var(--color-*)`, então as peças
 * precisam do hex. Os valores abaixo são cópia exata de app/globals.css
 * (@theme); tests/e2e/social/cores.spec.ts falha se divergirem.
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
