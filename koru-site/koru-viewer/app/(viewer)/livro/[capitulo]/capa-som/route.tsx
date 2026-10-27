import { responderCapaSom } from "@/lib/audio/capa-som"

/* Capa quadrada da faixa (artwork da Media Session, 512 e 192). */
export async function GET(request: Request, { params }: { params: Promise<{ capitulo: string }> }) {
  const { capitulo } = await params
  return responderCapaSom(request, `livro/${capitulo}`)
}
