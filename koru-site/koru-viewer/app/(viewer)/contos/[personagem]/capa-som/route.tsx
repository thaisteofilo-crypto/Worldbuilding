import { responderCapaSom } from "@/lib/audio/capa-som"

/* Capa quadrada da faixa (artwork da Media Session, 512 e 192). */
export async function GET(request: Request, { params }: { params: Promise<{ personagem: string }> }) {
  const { personagem } = await params
  return responderCapaSom(request, `contos/${personagem}`)
}
