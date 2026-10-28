import { gerarDoppler, normalizaProporcao } from "@/lib/grafismo/doppler"
import { CHAVES_GRAFISMO, grafismoDe } from "@/lib/grafismo/mapa"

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
 */

export const dynamic = "force-static"

export function generateStaticParams() {
  return CHAVES_GRAFISMO.map((c) => ({ chave: `${c}.svg`.split("/") }))
}

const ARQUIVO = /^([a-z0-9-]+)(?:\.r(\d(?:\.\d{1,2})?))?(\.m0)?\.svg$/

export async function GET(_req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const partes = (await params).chave
  const arq = ARQUIVO.exec(partes.at(-1) ?? "")
  if (!arq || partes.length > 3) return new Response("Não encontrado", { status: 404 })
  const chave = [...partes.slice(0, -1), arq[1]].join("/")
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(chave)) return new Response("Não encontrado", { status: 404 })
  const g = grafismoDe(chave)
  const proporcao = normalizaProporcao(arq[2] ? Number(arq[2]) : 1)
  const { svg } = gerarDoppler({ slug: chave, modelo: g.modelo, proporcao, margem: !arq[3] })
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
