import { ImageResponse } from "next/og"

import { isOffline } from "@/lib/offline"

/*
 * Amostras da galeria para KORU_OFFLINE=1 (só em dev, sem Supabase).
 * PNG 800×1000 em faixas de duas cores do universo, luz clara vinda de cima.
 * Em produção responde 404: as imagens reais vêm do bucket "gallery".
 */

// Cores de components/../globals.css (oru, temu, bomi, solido, azulfrio, pinho).
const PARES: [string, string][] = [
  ["#e8b64c", "#578e80"],
  ["#c9b8f2", "#4a4458"],
  ["#f7eb8b", "#e48365"],
  ["#d6d6d6", "#4a4458"],
  ["#8fc3e6", "#c9b8f2"],
  ["#b7a6e0", "#4a4458"],
  ["#edd3e0", "#e06861"],
]
const VEU = "linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 55%)"

export async function GET(_req: Request, { params }: { params: Promise<{ n: string }> }) {
  if (!isOffline()) return new Response("Não encontrado", { status: 404 })
  const { n } = await params
  const i = Math.max(0, (Number.parseInt(n, 10) || 1) - 1) % PARES.length
  const [a, b] = PARES[i]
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
