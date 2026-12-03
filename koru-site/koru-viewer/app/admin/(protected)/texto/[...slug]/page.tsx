import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Documento, type ParteDocumento } from "@/components/admin/documento"
import { obraPorSlug } from "@/lib/navigation"
import { lerLinkSubstack } from "@/lib/social/canais"
import { audioDoTexto } from "../../../_lib/audio"
import { lerTexto } from "../../../_lib/textos"

interface Props {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ agendar?: string; parte?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const texto = await lerTexto(slug.map(decodeURIComponent).join("/"))
  return { title: texto?.titulo ?? "Texto" }
}

/* R6: Texto | Áudio | Divulgar em abas (?parte=audio|divulgar), nunca empilhados. */
export default async function TextoPage({ params, searchParams }: Props) {
  const { slug: partes } = await params
  const slug = partes.map(decodeURIComponent).join("/")
  const [texto, audio, busca, substack] = await Promise.all([
    lerTexto(slug),
    audioDoTexto(slug),
    searchParams,
    lerLinkSubstack().catch(() => null),
  ])
  if (!texto) notFound()
  const parte: ParteDocumento = busca.parte === "audio" || busca.parte === "divulgar" ? busca.parte : "texto"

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
      abrirAgendando={busca.agendar === "1"}
      parte={parte}
      substack={substack}
    />
  )
}
