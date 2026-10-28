import "server-only"

import { ImageResponse } from "next/og"

import { dataUri, FUNDO } from "@/lib/grafismo/base"
import { gerarGrafismo } from "@/lib/grafismo/faixas"
import { estiloGrao } from "@/lib/grafismo/grao"
import { obraPorSlug } from "@/lib/navigation"

/*
 * Capa quadrada da faixa para a Media Session (artwork 512 e 192, AUD-01;
 * pacote A): a miniatura do grafismo (série Faixas) da obra, com o mesmo grão,
 * rasterizada em PNG pelo `next/og` (alguns sistemas não aceitam SVG como
 * artwork).
 */

export async function responderCapaSom(request: Request, slug: string): Promise<Response> {
  const obra = obraPorSlug(slug)
  if (!obra) return new Response("Não encontrado", { status: 404 })
  const lado = new URL(request.url).searchParams.get("t") === "192" ? 192 : 512
  const { svg } = gerarGrafismo({ slug: obra.slug, grao: false, poeira: false })

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: lado, height: lado, background: FUNDO }}>
        <img src={dataUri(svg)} alt="" width={lado} height={lado} />
        <div style={estiloGrao(0, 0, lado, lado)} />
      </div>
    ),
    { width: lado, height: lado, headers: { "Cache-Control": "public, max-age=86400" } }
  )
}
