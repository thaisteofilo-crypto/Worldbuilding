import "server-only"

import { ImageResponse } from "next/og"

import { obraPorSlug } from "@/lib/navigation"
import { geometriaCapa } from "@/components/koru/capa-granulada"

/*
 * Capa quadrada da faixa para a Media Session (artwork 512 e 192, AUD-01).
 * Mesma composição da CapaGranulada (faixas pelo hash do slug, elipse com
 * as cores invertidas, véu claro vindo de cima: a luz desce do teto do
 * Akwu), recortada em quadrado. Gerador de imagem `next/og`: como os
 * templates sociais, resolve os tokens de cor para hex aqui (satori não lê
 * variáveis CSS). Os valores espelham app/globals.css.
 */

const TOKENS: Record<string, string> = {
  paper: "#f9f9f7",
  ink: "#000000",
  "mist-200": "#d2ddd2",
  coral: "#e06861",
  pinho: "#578e80",
  azul: "#5491c9",
  amarelo: "#f7eb8b",
  petroleo: "#67acb8",
  "rosa-palido": "#edd3e0",
  oru: "#e8b64c",
  temu: "#b7a6e0",
  bomi: "#c9b8f2",
  solido: "#4a4458",
  cinza: "#a7a6a9",
  azulfrio: "#8fc3e6",
}

/** Véu claro de cima para baixo (luz do teto do Akwu). */
const VEU_DO_TETO = "linear-gradient(to bottom, rgba(255,255,255,0.22), rgba(255,255,255,0) 60%)"

function hex(token: string): string {
  const m = token.match(/--color-([a-z0-9-]+)/)
  return (m && TOKENS[m[1]]) || TOKENS.paper
}

export async function responderCapaSom(request: Request, slug: string): Promise<Response> {
  const obra = obraPorSlug(slug)
  if (!obra) return new Response("Não encontrado", { status: 404 })
  const lado = new URL(request.url).searchParams.get("t") === "192" ? 192 : 512

  const variante = obra.personagem === "amara" ? "dissolucao" : "padrao"
  const { W, H, n, cx, cy, rx, ry } = geometriaCapa(obra.slug, variante)
  const escala = lado / W
  const desloc = (H * escala - lado) / 2
  const faixa = (H / n) * escala
  const a = hex(obra.cores[0])
  const b = hex(obra.cores[1])

  const faixas = (x: string, y: string) =>
    Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ display: "flex", width: lado, height: faixa, background: i % 2 ? y : x }} />
    ))

  const ex = { left: (cx - rx) * escala, top: (cy - ry) * escala - desloc, w: rx * 2 * escala, h: ry * 2 * escala }

  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: lado, height: lado, overflow: "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", position: "absolute", top: -desloc, left: 0 }}>
          {faixas(a, b)}
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: ex.left,
            top: ex.top,
            width: ex.w,
            height: ex.h,
            borderRadius: "50%",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "absolute",
              top: -desloc - ex.top,
              left: -ex.left,
            }}
          >
            {faixas(b, a)}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            inset: 0,
            backgroundImage: VEU_DO_TETO,
          }}
        />
      </div>
    ),
    { width: lado, height: lado, headers: { "Cache-Control": "public, max-age=86400" } }
  )
}
