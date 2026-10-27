import { dadosDaPeca } from "@/lib/social/render"

/*
 * Dados do "Gerar post" (P7, SOC-02): título, rótulo, frase padrão e alt
 * sugerido da obra, para a prévia vir preenchida.
 */

export const runtime = "nodejs"

export async function GET(_req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const { chave } = await params
  const dados = dadosDaPeca(chave.map(decodeURIComponent).join("/"))
  if (!dados) return Response.json({ erro: "Obra não encontrada." }, { status: 404 })
  return Response.json(dados, { headers: { "Cache-Control": "public, max-age=300" } })
}
