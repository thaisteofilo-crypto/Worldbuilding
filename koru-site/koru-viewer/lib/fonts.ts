import { Bricolage_Grotesque, DM_Mono, Instrument_Sans, Newsreader } from "next/font/google"

/*
 * Quatro famílias, nenhuma itálica (IDV-02):
 * - Instrument Sans: interface (variável, eixo wght)
 * - Newsreader: leitura e títulos de obra (variável, eixo opsz; só estilo normal)
 * - Bricolage Grotesque 800: marca e títulos de seção
 * - DM Mono 400: créditos
 * As variáveis CSS são consumidas por app/globals.css (@theme inline).
 * Só o subconjunto latin (P8, PERF-02): o português inteiro cabe nele e o
 * latin-ext não cobre nenhum caractere a mais do conteúdo (as setas e os
 * fios de caixa dos documentos não estão em nenhum dos dois).
 */

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-instrument-sans",
})

const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-newsreader",
})

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "800",
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-bricolage",
})

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: "400",
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
  variable: "--font-dm-mono",
})

export const fontVariables = [
  instrumentSans.variable,
  newsreader.variable,
  bricolage.variable,
  dmMono.variable,
].join(" ")
