import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BotaoLink } from "@/components/ui/botao-link"
import { EstudioShell, painel } from "@/components/estudio/estudio-shell"
import { Markdown } from "@/components/estudio/markdown"
import { readSistema } from "@/lib/estudio/koru"

const DOCS: Record<string, string> = {
  "guia-mestre": "Guia mestre",
  "sistema-de-desenvolvimento": "Sistema de desenvolvimento",
  "passo-a-passo": "Passo a passo",
}

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }))
}

type Props = { params: Promise<{ doc: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { doc } = await params
  return { title: DOCS[doc] ?? "Sistema" }
}

export default async function Page({ params }: Props) {
  const { doc } = await params
  const md = readSistema(doc)
  if (!md || !DOCS[doc]) notFound()
  const corpo = md.content.replace(/^\s*#\s+.+\r?\n/, "")
  return (
    <EstudioShell
      title={DOCS[doc]}
      breadcrumb="Estúdio / Sistema"
      actions={
        doc === "passo-a-passo" ? (
          <BotaoLink href="/estudio/regras-de-koru.html" target="_blank" rel="noopener" variant="secundaria" size="compacto">
            Abrir as regras em tela cheia
          </BotaoLink>
        ) : undefined
      }
    >
      <article className={`${painel} md:p-8`}>
        <Markdown>{corpo}</Markdown>
      </article>
    </EstudioShell>
  )
}
