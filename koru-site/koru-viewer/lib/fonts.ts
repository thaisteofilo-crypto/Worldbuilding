import localFont from "next/font/local"

/*
 * Duas famílias (2026-11-24, pedido da autora):
 * - Inter Tight, peso 300, nos títulos (--font-display).
 * - Hanken Grotesk no texto corrido e na interface (--font-sans, --font-serif).
 * Ambas variáveis, eixo wght 100–900, só estilo normal (IDV-02: nunca itálico).
 *
 * Hospedadas no repositório (app/fonts, licença OFL; PERF-02/PERF-04): o
 * build não depende de rede e o navegador não abre conexão com outro
 * domínio. Só o subconjunto latin: o português inteiro cabe nele.
 *
 * "swap" + fallback ajustado (Arial com as métricas da face): a fonte
 * sempre aparece e a troca não desloca a caixa do texto (IDV-06).
 */
const interTight = localFont({
  src: "../app/fonts/inter-tight-latin-wght.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-inter-tight",
})

const hanken = localFont({
  src: "../app/fonts/hanken-grotesk-latin-wght.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-hanken",
})

export const fontVariables = `${interTight.variable} ${hanken.variable}`
