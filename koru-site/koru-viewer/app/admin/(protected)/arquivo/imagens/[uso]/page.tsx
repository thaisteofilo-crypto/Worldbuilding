import type { Metadata } from "next"

import { ABAS_IMAGENS, Abas } from "@/components/admin/abas"
import { notFound, permanentRedirect } from "next/navigation"

import { GradeImagens } from "@/components/admin/grade-imagens"
import { TITULO_USO, ehUso, itensDe } from "../../../../_lib/imagens"
import { Voltar } from "@/components/admin/voltar"

interface Props {
  params: Promise<{ uso: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { uso } = await params
  return { title: ehUso(uso) ? TITULO_USO[uso] : "Imagens" }
}

export default async function ImagensPage({ params }: Props) {
  const { uso } = await params
  if (!ehUso(uso)) notFound()
  // As imagens da home são os Banners (um cartão de Arquivo, ADM-01).
  if (uso === "home") permanentRedirect("/admin/arquivo/banners")
  // A galeria saiu do site (decisão da autora): nada a trocar aqui.
  if (uso === "galeria") permanentRedirect("/admin/arquivo/imagens")
  const itens = await itensDe(uso)

  return (
    <div className="flex flex-col gap-6">
      <Voltar href="/admin/arquivo">Arquivo</Voltar>
      <Abas rotulo="Tipos de imagem" itens={ABAS_IMAGENS} atual={`/admin/arquivo/imagens/${uso}`} />
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">{TITULO_USO[uso]}</h1>
        <p className="mt-2 text-ui">Toque numa imagem para trocar. Sem imagem, o site usa a capa gerada.</p>
      </div>
      {itens.length === 0 ? (
        <p className="text-ui">Nada para mostrar aqui ainda.</p>
      ) : (
        <GradeImagens uso={uso} itens={itens} />
      )}
    </div>
  )
}
