import { hashTexto, normalizaProporcao } from "@/lib/grafismo/base"
import { gerarGrafismo } from "@/lib/grafismo/faixas"
import { CHAVES_GRAFISMO } from "@/lib/grafismo/mapa"

/*
 * Grafismo da obra como arquivo SVG (07 §Variações + emenda 2026-10-28).
 * /grafismo/<chave>.svg, ex.: /grafismo/contos/amara.svg, /grafismo/mundo.svg.
 * Gerado no build para o catálogo (generateStaticParams) e sob demanda para
 * obra nova; cache imutável, porque a URL leva a versão do gerador (?v=).
 * O cliente só recebe um <img>: nenhum JS do gerador vai para o navegador.
 *
 * Variante de área útil no nome do arquivo (rota estática não lê a query):
 * /grafismo/contos/amara.r2.66.m0.svg = proporção 2,66 (largura/altura),
 * sem margem própria (o componente dá a margem com padding).
 *
 * Camadas do grão (PERF-02): `.g0` é o desenho sem grão; `.gn` é só o grão
 * (o componente aplica soft-light no <img>) e `.gp` só a poeira. A capa da
 * primeira dobra pinta o `.g0` (barato, vira o LCP) e o grão por cima logo
 * depois: o feTurbulence leva ~1 s para rasterizar e segurava o LCP. O
 * resultado empilhado é o mesmo SVG de uma camada (mesma semente, mesma
 * opacidade, mesmo modo de mistura).
 */

export const dynamic = "force-static"

export function generateStaticParams() {
  return CHAVES_GRAFISMO.map((c) => ({ chave: `${c}.svg`.split("/") }))
}

const ARQUIVO = /^([a-z0-9-]+)(?:\.r(\d(?:\.\d{1,2})?))?(\.m0)?(?:\.(g0|gn|gp))?\.svg$/

/** Só o grão (`gn`) ou só a poeira (`gp`), com os filtros de lib/grafismo/faixas. */
function camadaDeGrao(chave: string, proporcao: number, tipo: "gn" | "gp"): string {
  const lado = 600
  const [W, H] = proporcao >= 1 ? [Math.round(lado * proporcao), lado] : [lado, Math.round(lado / proporcao)]
  const s = hashTexto(chave) % 997
  const filtro =
    tipo === "gn"
      ? `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${s}" stitchTiles="stitch"/>` +
        `<feColorMatrix type="saturate" values="0"/>`
      : `<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="${(s * 7 + 3) % 997}" stitchTiles="stitch"/>` +
        `<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 -5.2"/>`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<defs><filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${filtro}</filter></defs>` +
    `<rect width="${W}" height="${H}" filter="url(#f)" opacity="${tipo === "gn" ? ".24" : ".06"}"/></svg>`
  )
}

export async function GET(_req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const partes = (await params).chave
  const arq = ARQUIVO.exec(partes.at(-1) ?? "")
  if (!arq || partes.length > 3) return new Response("Não encontrado", { status: 404 })
  const chave = [...partes.slice(0, -1), arq[1]].join("/")
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(chave)) return new Response("Não encontrado", { status: 404 })
  const proporcao = normalizaProporcao(arq[2] ? Number(arq[2]) : 1)
  const camada = arq[4] as "g0" | "gn" | "gp" | undefined
  const svg =
    camada === "gn" || camada === "gp"
      ? camadaDeGrao(chave, proporcao, camada)
      : gerarGrafismo({ slug: chave, proporcao, grao: camada !== "g0" }).svg
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
