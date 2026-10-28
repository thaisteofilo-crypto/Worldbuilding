import type { Metadata } from "next"
import Link from "next/link"

import { ABAS_IMAGENS, Abas } from "@/components/admin/abas"
import { notFound, permanentRedirect } from "next/navigation"

import { GradeImagens } from "@/components/admin/grade-imagens"
import { TITULO_USO, ehUso, itensDe } from "../../../../_lib/imagens"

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
  const itens = await itensDe(uso)

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <Abas rotulo="Tipos de imagem" itens={ABAS_IMAGENS} atual={`/admin/arquivo/imagens/${uso}`} />
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">{TITULO_USO[uso]}</h1>
        <p className="mt-2 text-ui">Toque numa imagem para trocar. Sem imagem, o site usa a capa gerada.</p>
      </div>
      {itens.length === 0 && uso !== "galeria" ? (
        <p className="text-ui">Nada para mostrar aqui ainda.</p>
      ) : (
        <GradeImagens uso={uso} itens={itens} permitirNova={uso === "galeria"} />
      )}
    </div>
  )
}
