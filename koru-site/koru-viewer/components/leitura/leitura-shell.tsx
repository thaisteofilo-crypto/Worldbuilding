/*
 * Página de leitura ÚNICA (R6, TIP-05): livro, contos, bíblia e Mundo.
 * `LeituraShell(props: LeituraShellProps)`.
 *
 * Rótulo → título → (lede) → texto → fim, em sequência, sem imagem, capa
 * ou ilustração acima do título e sem botão "Ler": a primeira linha do
 * corpo aparece na primeira tela (390×844).
 * A página rola pelo documento (nada de ScrollArea nem altura de tela fixa).
 * Uma coluna centrada (~42rem) em qualquer largura; os controles (ouvir,
 * tamanho da letra, sumário) são a caixa da CromoLeitura, a mesma nos 4 tipos.
 *
 * Server Component assíncrono: busca a faixa publicada da obra (contrato
 * P6) e a das vizinhas, para "Ouvir" e para próxima/anterior na tela de
 * bloqueio. Texto sem áudio não mostra nada de áudio.
 */

import * as React from "react"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, proximoDe } from "@/lib/navigation"
import { coresDoPersonagem, corDaObra } from "@/lib/characters"
import { romano } from "@/components/koru/content-utils"
import { getPublicados } from "@/lib/data/catalog"
import { obterFaixa } from "@/lib/audio/faixa"
import type { ObraAudio, OfertaAudio, VizinhaAudio } from "@/components/audio/audio-store"
import { personagemDaObra } from "@/components/leitura/rotulo-capitulo"
import { CabecalhoLeitura, GRADE_LEITURA } from "@/components/leitura/cabecalho-leitura"
import { CromoLeitura } from "@/components/leitura/cromo-leitura"
import { CorpoAdiado } from "@/components/ui/corpo-adiado"
import { ProvedorNavegacao, type NavegacaoLeitura } from "@/components/leitura/navegacao-leitura"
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
  /** No máximo 1 linha de apoio sob o título (ex.: a epígrafe do conto). */
  lede?: string | null
  /** Itens do sumário, na ordem do texto. */
  sumario: readonly ItemSumario[]
  /** Conteúdo extra do painel (ex.: <NesteConto/> da P3). */
  extras?: React.ReactNode
  /**
   * Blocos na largura do site, entre o cabeçalho e a coluna de leitura
   * (R8, /mundo: os carrosséis sangram como na home; o texto corrido segue
   * na coluna).
   */
  largo?: React.ReactNode
  /** Cabeçalho na margem esquerda do site, e não na coluna centrada (/mundo). */
  cabecalhoAEsquerda?: boolean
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
  lede,
  sumario,
  extras,
  largo,
  cabecalhoAEsquerda = false,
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

  // Prosa (livro e contos) x técnico (bíblia, Mundo): só marca o tipo (testes, áudio); o desenho é o mesmo.
  const prosa = obra.tipo === "capitulo" || obra.tipo === "epilogo" || obra.tipo === "conto"

  const personagem = personagemDaObra(obra)
  const cor = personagem ? coresDoPersonagem(personagem)?.dot : undefined

  // Sumário: capítulos e cor resolvidos aqui, fora do JS do leitor (PERF-03).
  const livro = obra.tipo === "capitulo" || obra.tipo === "epilogo"
  const navegacao: NavegacaoLeitura = {
    cor: corDaObra(obra),
    capitulos: livro
      ? CATALOGO.livro.map((cap) => ({
          slug: cap.slug,
          href: cap.href,
          texto: cap.tipo === "epilogo" ? cap.titulo : `${romano(cap.ordem + 1)} · ${cap.titulo}`,
        }))
      : [],
  }

  return (
    <article
      data-slot="leitura-shell"
      data-obra={obra.slug}
      style={cor ? ({ "--cor-obra": cor } as React.CSSProperties) : undefined}
    >
      {/* DIAG-01: cabeçalho e corpo na mesma grade (GRADE_LEITURA) e na mesma
          coluna (.coluna): rótulo, h1, subtítulo e texto no mesmo eixo esquerdo. */}
      <CabecalhoLeitura obra={obra} titulo={titulo} lede={lede} aEsquerda={cabecalhoAEsquerda} />

      {/* PERF-02: corpo e flutuantes num boundary próprio; o título vai no HTML inicial. */}
      <CorpoAdiado>
        <ProvedorNavegacao valor={navegacao}>
          {/* M8-HIE-01: o invólucro deixa a caixa de controles saber quando
              cobre um card dos blocos largos (e recolher). */}
          {largo && <div data-slot="leitura-largo">{largo}</div>}
          {/* MOV-02, HEU-02: o fade de entrada do corpo (`.chega`) vem do CorpoAdiado. */}
          <div className={GRADE_LEITURA}>
            <div
              data-slot="leitura-corpo"
              data-prosa={prosa ? "" : undefined}
              className={`${styles.coluna} ${styles.corpo}`}
            >
              {children}
            </div>
          </div>

          {fim}

          <CromoLeitura obra={obra} itens={sumario} oferta={oferta} extras={extras} />
        </ProvedorNavegacao>
      </CorpoAdiado>
    </article>
  )
}
