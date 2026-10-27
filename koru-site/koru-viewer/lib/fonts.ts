import { Bricolage_Grotesque, DM_Mono, Instrument_Sans, Newsreader } from "next/font/google"

/*
 * Quatro famílias, nenhuma itálica (IDV-02):
 * - Instrument Sans: interface (variável, eixos wght + wdth)
 * - Newsreader: leitura e títulos de obra (variável, eixo opsz; só estilo normal)
 * - Bricolage Grotesque 800: marca e títulos de seção
 * - DM Mono 400: créditos
 * As variáveis CSS são consumidas por app/globals.css (@theme inline).
 */

export const instrumentSans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-instrument-sans",
})

export const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-newsreader",
})

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: "800",
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-bricolage",
})

export const dmMono = DM_Mono({
  subsets: ["latin", "latin-ext"],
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
