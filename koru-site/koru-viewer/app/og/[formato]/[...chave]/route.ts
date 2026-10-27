import { ehFormato } from "@/lib/social/peca"
import { respostaPeca } from "@/lib/social/render"

/*
 * Peças sociais (P7, SOC-01): /og/{feed|story|og}/<chave>[?frase=...][&baixar]
 *   /og/feed/contos/amara · /og/story/livro/01 · /og/og/personagens/oruku
 * Sem `frase`, usa a frase padrão da obra; `frase=` vazio tira a frase.
 * `baixar` devolve como anexo (nome "koru-<chave>-<formato>.png").
 */

export const runtime = "nodejs"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ formato: string; chave: string[] }> }
) {
  const { formato, chave } = await params
  if (!ehFormato(formato)) return new Response("Formato desconhecido.", { status: 404 })
  return respostaPeca(req, formato, chave.map(decodeURIComponent).join("/"))
}
