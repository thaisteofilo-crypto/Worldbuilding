import { ImageResponse } from "next/og"

import { isOffline } from "@/lib/offline"
import { HEX } from "@/lib/social/cores"

/*
 * Amostras da galeria para KORU_OFFLINE=1 (só em dev, sem Supabase).
 * PNG 800×1000 em faixas de duas cores do universo, luz clara vinda de cima.
 * Em produção responde 404: as imagens reais vêm do bucket "gallery".
 */

// Tokens de capa (HEX espelha @theme de app/globals.css; Satori não lê var()).
type Cor = keyof typeof HEX
const PARES: [Cor, Cor][] = [
  ["oru", "pinho"],
  ["bomi", "solido"],
  ["amarelo", "laranja"],
  ["cinza-claro", "solido"],
  ["azulfrio", "bomi"],
  ["temu", "solido"],
  ["rosa-palido", "coral"],
]
// Luz do teto: véu do papel, mais forte em cima.
const VEU = `linear-gradient(180deg, ${HEX.paper}59 0%, ${HEX.paper}00 55%)`

export async function GET(_req: Request, { params }: { params: Promise<{ n: string }> }) {
  if (!isOffline()) return new Response("Não encontrado", { status: 404 })
  const { n } = await params
  const i = Math.max(0, (Number.parseInt(n, 10) || 1) - 1) % PARES.length
  const [a, b] = PARES[i].map((c) => HEX[c])
  const faixas = 5 + (i % 3)
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", position: "relative" }}>
        {Array.from({ length: faixas }, (_, k) => (
          <div key={k} style={{ flex: 1, background: k % 2 ? b : a }} />
        ))}
        <div style={{ position: "absolute", inset: 0, background: VEU }} />
      </div>
    ),
    { width: 800, height: 1000, headers: { "Cache-Control": "public, max-age=3600" } }
  )
}
