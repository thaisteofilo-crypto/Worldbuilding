import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Documento } from "@/components/admin/documento"
import { obraPorSlug } from "@/lib/navigation"
import { audioDoTexto } from "../../../_lib/audio"
import { lerTexto } from "../../../_lib/textos"

interface Props {
  params: Promise<{ slug: string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const texto = await lerTexto(slug.map(decodeURIComponent).join("/"))
  return { title: texto?.titulo ?? "Texto" }
}

export default async function TextoPage({ params }: Props) {
  const { slug: partes } = await params
  const slug = partes.map(decodeURIComponent).join("/")
  const [texto, audio] = await Promise.all([lerTexto(slug), audioDoTexto(slug)])
  if (!texto) notFound()

  return (
    <Documento
      key={slug}
      slug={texto.slug}
      titulo={texto.titulo}
      corpo={texto.corpo}
      tipo={texto.tipo}
      href={texto.href}
      estado={texto.estado}
      publicarEm={texto.publicarEm}
      canonico={texto.canonico}
      obra={obraPorSlug(texto.slug)}
      audio={audio.publicada}
    />
  )
}
