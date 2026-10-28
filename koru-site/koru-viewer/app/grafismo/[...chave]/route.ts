import { gerarDoppler } from "@/lib/grafismo/doppler"
import { CHAVES_GRAFISMO, grafismoDe } from "@/lib/grafismo/mapa"

/*
 * Grafismo Doppler da obra como arquivo SVG (07 §Variações, IDV-05).
 * /grafismo/<chave>.svg, ex.: /grafismo/contos/amara.svg, /grafismo/mundo.svg.
 * Gerado no build para o catálogo (generateStaticParams) e sob demanda para
 * obra nova; cache imutável, porque a URL leva a versão do gerador (?v=).
 * O cliente só recebe um <img>: nenhum JS do gerador vai para o navegador.
 */

export const dynamic = "force-static"

export function generateStaticParams() {
  return CHAVES_GRAFISMO.map((c) => ({ chave: `${c}.svg`.split("/") }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const partes = (await params).chave
  const ultima = partes.at(-1) ?? ""
  if (!ultima.endsWith(".svg") || partes.length > 3) return new Response("Não encontrado", { status: 404 })
  const chave = [...partes.slice(0, -1), ultima.slice(0, -4)].join("/")
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(chave)) return new Response("Não encontrado", { status: 404 })
  const g = grafismoDe(chave)
  const { svg } = gerarDoppler({ slug: chave, modelo: g.modelo, cor: g.cor })
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
