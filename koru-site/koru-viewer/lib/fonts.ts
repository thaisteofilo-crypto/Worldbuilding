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
  // IDV-06: preload + "optional": chega antes da 1ª pintura; se atrasar
  // (rede ou CPU lentas), a página fica no fallback inteiro, sem troca.
  display: "optional",
  adjustFontFallback: "Arial",
  variable: "--font-instrument-sans",
})

const newsreader = localFont({
  src: "../app/fonts/newsreader-latin-opsz-wght.woff2",
  weight: "200 800",
  style: "normal",
  // IDV-06 (CLS = 0): "optional", nunca "swap". A face só é usada na
  // primeira pintura de quem já a tem em cache (script de app/layout.tsx);
  // se não chegar na janela curta, a página inteira fica no fallback, sem
  // troca e sem deslocamento.
  display: "optional",
  adjustFontFallback: "Times New Roman",
  // 130 KB: sem preload e pedida só depois do load (PERF-02). O texto pinta
  // na hora no fallback com métricas ajustadas e troca sem deslocar; o
  // arquivo não disputa banda com o HTML, o JS e as fontes da marca antes
  // do LCP. Quem liga é components/ui/fonte-leitura-tardia.tsx.
  preload: false,
  variable: "--font-newsreader-arquivo",
})

/*
 * Antes do load, --font-newsreader (lido por app/globals.css) aponta só para
 * o fallback ajustado ("… Fallback", Times New Roman com size-adjust): o
 * navegador não pede o woff2. Depois, vira var(--font-newsreader-arquivo).
 * Sem JS, o <noscript> de app/layout.tsx liga a fonte na hora.
 */
export const serifInicial = newsreader.style.fontFamily.split(",").slice(1).join(",").trim()
/** Nome da família do woff2 (primeiro item), para a carga tardia no cliente. */
export const familiaNewsreader = newsreader.style.fontFamily.split(",")[0].trim().replace(/^['"]|['"]$/g, "")

const bricolage = localFont({
  src: "../app/fonts/bricolage-grotesque-latin-800.woff2",
  weight: "800",
  style: "normal",
  // IDV-06: preload + "optional": chega antes da 1ª pintura; se atrasar
  // (rede ou CPU lentas), a página fica no fallback inteiro, sem troca.
  display: "optional",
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
