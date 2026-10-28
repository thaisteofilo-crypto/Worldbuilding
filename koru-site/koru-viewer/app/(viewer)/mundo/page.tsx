import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { CATALOGO } from "@/lib/navigation"
import { characterOrder } from "@/lib/characters"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { getPublicados } from "@/lib/data/catalog"
import { BuscaCampo } from "@/components/busca/busca-campo"
import { CharacterDot } from "@/components/koru/character-dot"
import { IlustracaoSlot } from "@/components/koru/ilustracao-slot"
import { SectionHeader } from "@/components/koru/section-header"
import { FICHAS } from "@/components/lore/fichas"

/*
 * Porta "Mundo" (P3, MUN-03). Um índice só, em linhas, sem carrossel:
 * Personagens (bolinha + nome), Bíblia (as partes em ordem) e Galeria e
 * perguntas. Busca no topo (P4). No máximo 32 focáveis na página.
 */

export const metadata: Metadata = {
  title: "Mundo",
  description: "Personagens, a bíblia e as cenas do Akwu.",
}

const LINHA = "group flex min-h-[52px] items-center gap-3 border-b border-ink py-3.5 transition-colors duration-150 hover:bg-mist-50"
/* Título de linha (IDV-07): o eixo wght acende de 400 a 700 em .3s no hover,
   com a largura em 700 reservada (wght-reserve), então nada ao lado se mexe. */
function Titulo({ children }: { children: string }) {
  return (
    <span className="wght-reserve font-serif text-obra" data-text={children}>
      <span className="wght-hover wght-movel">{children}</span>
    </span>
  )
}

function Linha({ href, children, extra }: { href: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <li>
      <Link href={href} className={LINHA}>
        {children}
        {extra && <span className="ml-auto hidden max-w-[50%] text-right text-ui md:block">{extra}</span>}
      </Link>
    </li>
  )
}

function Bloco({ id, titulo, children, className }: { id: string; titulo: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={cn("scroll-mt-[calc(var(--header-h)+21px)]", className)}>
      <SectionHeader id={`${id}-titulo`} titulo={titulo} />
      <ul>{children}</ul>
    </section>
  )
}

export default async function MundoPage() {
  const [siteContent, publicados] = await Promise.all([getSiteContent(), getPublicados()])
  const personagens = characterOrder.filter((slug) => isPublic(getPublishConfig(siteContent, `personagens/${slug}`)))
  const biblia = CATALOGO.biblia.filter((o) => publicados.has(o.slug))

  return (
    <div className="site-container pb-24 pt-10 md:pt-[66px]">
      <header className="mx-auto flex max-w-[868px] flex-col items-center gap-6 text-center">
        <h1 className="font-serif text-caps font-medium uppercase tracking-[0.011em] md:text-caps-lg">Mundo</h1>
        <IlustracaoSlot nome="mundo" alt="" prioridade className="max-w-[400px]" />
        <p className="max-w-[36ch] font-serif text-obra">Quem habita o Akwu, como ele funciona e o que já foi visto lá.</p>
        <div className="w-full max-w-[560px]">
          <BuscaCampo rotulo="Buscar no Mundo" />
        </div>
      </header>

      <div className="mx-auto mt-16 grid max-w-[1100px] gap-16 md:mt-24 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10">
        {personagens.length > 0 && (
          <Bloco id="personagens" titulo="Personagens">
            {personagens.map((slug) => {
              const f = FICHAS[slug]
              return (
                <Linha key={slug} href={`/personagens/${slug}`} extra={f.especie.split(".")[0]}>
                  <CharacterDot personagem={slug} label={f.nome} decorativa />
                  <Titulo>{f.nome}</Titulo>
                </Linha>
              )
            })}
          </Bloco>
        )}

        {biblia.length > 0 && (
          <Bloco id="biblia" titulo="Bíblia" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {biblia.map((o) => (
              <Linha key={o.slug} href={o.href}>
                <Titulo>{o.titulo}</Titulo>
              </Linha>
            ))}
          </Bloco>
        )}

        <Bloco id="mais" titulo="Galeria e perguntas" className="lg:col-start-1 lg:row-start-2">
          <Linha href="/galeria" extra="Cenas do Akwu">
            <Titulo>Galeria</Titulo>
          </Linha>
          <Linha href="/perguntas-ao-mundo" extra="O que já perguntaram">
            <Titulo>Perguntas ao mundo</Titulo>
          </Linha>
        </Bloco>
      </div>
    </div>
  )
}
