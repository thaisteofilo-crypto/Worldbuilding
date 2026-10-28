import "server-only"

import { ImageResponse } from "next/og"

import { dataUri, FUNDO, gerarDoppler } from "@/lib/grafismo/doppler"
import { grafismoDe } from "@/lib/grafismo/mapa"
import { obraPorSlug } from "@/lib/navigation"

/*
 * Capa quadrada da faixa para a Media Session (artwork 512 e 192, AUD-01;
 * pacote A): a miniatura do grafismo Doppler da obra, com o mesmo grão,
 * rasterizada em PNG pelo `next/og` (alguns sistemas não aceitam SVG como
 * artwork).
 */

export async function responderCapaSom(request: Request, slug: string): Promise<Response> {
  const obra = obraPorSlug(slug)
  if (!obra) return new Response("Não encontrado", { status: 404 })
  const lado = new URL(request.url).searchParams.get("t") === "192" ? 192 : 512
  const g = grafismoDe(obra.slug)
  const { svg } = gerarDoppler({ slug: obra.slug, modelo: g.modelo, margem: false })

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: lado, height: lado, background: FUNDO }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori: só <img> */}
        <img src={dataUri(svg)} alt="" width={lado} height={lado} />
      </div>
    ),
    { width: lado, height: lado, headers: { "Cache-Control": "public, max-age=86400" } }
  )
}
