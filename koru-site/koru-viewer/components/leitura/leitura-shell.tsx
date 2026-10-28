/*
 * Página de leitura switch-lit (LEI-04, LEI-06, LEI-07, AUD-01). Contrato P0:
 * `LeituraShell(props: LeituraShellProps)`. Também usada pela P3 na bíblia.
 *
 * Capa → rótulo, título e epígrafe → texto, em sequência, sem botão "Ler":
 * a primeira linha do corpo aparece na primeira tela (390×844 e 320×568).
 * A página rola pelo documento (nada de ScrollArea nem altura de tela fixa).
 * Desktop (≥ 992px): coluna de 60–75 caracteres e, ao lado, o painel sage
 * fixo com o player (se houver áudio), o sumário com a linha de progresso,
 * A−/A+ e os extras. Mobile: o mesmo painel num sheet, atrás de 2
 * flutuantes ("Sumário" e "Ouvir").
 *
 * Server Component assíncrono: busca a faixa publicada da obra (contrato
 * P6) e a das vizinhas, para "Ouvir" e para próxima/anterior na tela de
 * bloqueio. Texto sem áudio não mostra nada de áudio.
 */

import { PainelFixo } from "@/components/leitura/painel-fixo"
import * as React from "react"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, proximoDe } from "@/lib/navigation"
import { coresDoPersonagem } from "@/lib/characters"
import { getPublicados } from "@/lib/data/catalog"
import { obterFaixa } from "@/lib/audio/faixa"
import type { ObraAudio, OfertaAudio, VizinhaAudio } from "@/components/audio/audio-store"
import { CapaLeitura } from "@/components/leitura/capa-leitura"
import { getImagem } from "@/lib/data/images"
import { RotuloObra, personagemDaObra } from "@/components/leitura/rotulo-capitulo"
import { PainelLeitura } from "@/components/leitura/painel-leitura"
import { DicaMundo } from "@/components/mundo/dica-mundo"
import { CromoLeitura } from "@/components/leitura/cromo-leitura"
import { CorpoAdiado } from "@/components/ui/corpo-adiado"
import styles from "@/components/leitura/leitura.module.css"

export interface ItemSumario {
  /** id do h2 no texto (âncora). */
  id: string
  titulo: string
}

interface LeituraShellProps {
  obra: Obra
  /** Título exibido no h1. */
  titulo: string
  /** Linha curta junto do título (ex.: a epígrafe do conto). */
  subtitulo?: string
  /** Itens do sumário, na ordem do texto. */
  sumario: readonly ItemSumario[]
  /** Capa granulada no topo (false na bíblia, que é técnica). */
  capa?: boolean
  /** Conteúdo extra do painel (ex.: <NesteConto/> da P3). */
  extras?: React.ReactNode
  /** Bloco final (normalmente <FimDeTexto/>). */
  fim?: React.ReactNode
  children: React.ReactNode
}

function paraAudio(obra: Obra): ObraAudio {
  return { slug: obra.slug, titulo: obra.titulo, href: obra.href }
}

async function vizinha(obra: Obra | null): Promise<VizinhaAudio | null> {
  if (!obra || obra.tipo === "mundo") return null
  return { obra: paraAudio(obra), faixa: await obterFaixa(obra) }
}

function anteriorDe(obra: Obra, publicados: ReadonlySet<string>): Obra | null {
  const todas = [...CATALOGO.livro, ...CATALOGO.contos, ...CATALOGO.biblia]
  return todas.find((o) => o.slug !== obra.slug && proximoDe(o.slug, publicados)?.slug === obra.slug) ?? null
}

export async function LeituraShell({
  obra,
  titulo,
  subtitulo,
  sumario,
  capa = true,
  extras,
  fim,
  children,
}: LeituraShellProps) {
  const publicados = await getPublicados()
  const faixa = await obterFaixa(obra)
  let oferta: OfertaAudio | null = null
  if (faixa) {
    const [proxima, anterior] = await Promise.all([
      vizinha(proximoDe(obra.slug, publicados)),
      vizinha(anteriorDe(obra, publicados)),
    ])
    oferta = { faixa, obra: paraAudio(obra), proxima, anterior }
  }

  // Abertura do Livro e dos Contos (mesmos destinos do header): slot de imagem (IDV-06).
  const slot = obra.href === "/livro/01" ? "livro" : obra.href === "/contos/amara" ? "contos" : undefined
  const imagemSlot = capa && slot ? await getImagem(`slot-${slot}`, "home") : null

  const personagem = personagemDaObra(obra)
  const cor = personagem ? coresDoPersonagem(personagem)?.dot : undefined

  return (
    <article
      data-slot="leitura-shell"
      data-obra={obra.slug}
      style={cor ? ({ "--cor-obra": cor } as React.CSSProperties) : undefined}
    >
      {capa && <CapaLeitura obra={obra} slot={slot} imagem={imagemSlot} />}

      <header className="site-container pb-9 pt-7 lg:pb-16 lg:pt-14">
        {obra.tipo !== "biblia" && obra.tipo !== "mundo" && <DicaMundo />}
        <RotuloObra obra={obra} />
        <h1 className="mt-3 max-w-[18ch] text-balance font-serif text-title font-medium lg:mt-5 lg:text-title-lg">
          {titulo}
        </h1>
        {subtitulo && (
          <p className="mt-4 max-w-[32ch] text-balance font-serif text-obra lg:mt-6">{subtitulo}</p>
        )}
      </header>

      {/* PERF-02: corpo e flutuantes num boundary próprio; capa e título vão no HTML inicial. */}
      <CorpoAdiado>
        <div className="site-container lg:grid lg:grid-cols-[minmax(0,1fr)_14.5rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-12">
          <div data-slot="leitura-corpo" className={styles.corpo}>
            {children}
          </div>
          <aside aria-label="Sumário e áudio" className="hidden lg:block">
            <PainelFixo>
              <PainelLeitura obra={obra} itens={sumario} extras={extras} variante="lateral" oferta={oferta} />
            </PainelFixo>
          </aside>
        </div>

        {fim}

        <CromoLeitura obra={obra} itens={sumario} oferta={oferta} extras={extras} />
      </CorpoAdiado>
    </article>
  )
}
