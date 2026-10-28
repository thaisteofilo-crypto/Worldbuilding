import localFont from "next/font/local"

/*
 * Quatro famílias, nenhuma itálica (IDV-02):
 * - Instrument Sans: interface (variável, eixo wght 400–700)
 * - Newsreader: leitura e títulos de obra (variável, eixos wght e opsz; só estilo normal)
 * - Bricolage Grotesque 800: marca e títulos de seção
 * - DM Mono 400: créditos
 * As variáveis CSS são consumidas por app/globals.css (@theme inline).
 *
 * Hospedadas no repositório (app/fonts, licença OFL; PERF-02/PERF-04): o
 * build não depende de rede e o navegador não abre conexão com outro
 * domínio. Só o subconjunto latin: o português inteiro cabe nele.
 */

const instrumentSans = localFont({
  src: "../app/fonts/instrument-sans-latin-wght.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-instrument-sans",
})

const newsreader = localFont({
  src: "../app/fonts/newsreader-latin-opsz-wght.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  // 130 KB: sem preload (PERF-02). O texto pinta na hora no fallback com
  // métricas ajustadas e troca sem deslocar; o arquivo não disputa banda
  // com o HTML, o CSS e as fontes da marca antes do LCP.
  preload: false,
  variable: "--font-newsreader",
})

const bricolage = localFont({
  src: "../app/fonts/bricolage-grotesque-latin-800.woff2",
  weight: "800",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-bricolage",
})

const dmMono = localFont({
  src: "../app/fonts/dm-mono-latin-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
  variable: "--font-dm-mono",
})

export const fontVariables = [
  instrumentSans.variable,
  newsreader.variable,
  bricolage.variable,
  dmMono.variable,
].join(" ")
