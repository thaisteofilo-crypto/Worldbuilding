"use client"

/*
 * Sumário com progresso embutido (LEI-07). Contrato P0:
 * `Sumario({ itens, obra, titulo })`.
 * - <nav aria-label="Sumário"> com lista; o item atual em negrito, com a
 *   bolinha da cor da obra e aria-current="location".
 * - Progresso só como linha (ProgressoLinha), sem porcentagem.
 * - No livro, a lista é a dos capítulos (1 toque até o capítulo N); as
 *   seções do capítulo aberto, se houver, aparecem dentro dele.
 * - Em contos e na bíblia, as seções do texto (âncoras): 1 toque rola até
 *   a seção. Dentro do sheet do mobile o toque também fecha o sheet
 *   (evento "koru:sumario-escolha"), e a seção fica no topo.
 * - `titulo=""` esconde o título (o sheet já tem o dele).
 */

import * as React from "react"
import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { CATALOGO } from "@/lib/navigation"
import { corDaObra } from "@/lib/characters"
import { useEstadoLeitura } from "@/lib/reading/observador-paragrafos"
import { CharacterDot } from "@/components/koru/character-dot"
import { romano } from "@/components/koru/content-utils"
import { ProgressoLinha } from "@/components/leitura/progresso-linha"
import type { ItemSumario } from "@/components/leitura/leitura-shell"

interface SumarioProps {
  itens: readonly ItemSumario[]
  obra: Obra
  /** Título do painel (padrão "Sumário"; "" esconde). */
  titulo?: string
}

export const EVENTO_ESCOLHA = "koru:sumario-escolha"

/**
 * Depois que o sheet (se houver) fechou e soltou a rolagem da página, roda
 * `acao`. No WebKit, rolar com o trava-rolagem ativo não tem efeito.
 */
function quandoLivre(acao: () => void) {
  const inicio = performance.now()
  const tentar = () => {
    const preso =
      document.querySelector("[data-koru-sheet]") !== null || document.body.hasAttribute("data-scroll-locked")
    if (!preso || performance.now() - inicio > 800) acao()
    else requestAnimationFrame(tentar)
  }
  requestAnimationFrame(tentar)
}

/** Fecha o sheet do sumário (se aberto) e rola até `alvo`. */
export function irPara(alvo: () => void) {
  window.dispatchEvent(new CustomEvent(EVENTO_ESCOLHA))
  quandoLivre(alvo)
}

function irParaSecao(id: string) {
  irPara(() => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ block: "start" })
    history.replaceState(null, "", `#${id}`)
  })
}

const classeItem =
  "group flex min-h-11 w-full items-center gap-2 py-2 text-left font-sans text-ui transition-colors"

function Rotulo({ texto, atual }: { texto: string; atual: boolean }) {
  return (
    <span className="wght-reserve min-w-0" data-text={texto}>
      <span className={cn(atual ? "font-bold" : "wght-hover")}>{texto}</span>
    </span>
  )
}

/* IDV-09: cor explícita da obra. No sheet (portal fora do <article>) a
 * variável --cor-obra não chega, e a bolinha virava um anel vazio. */
function Bolinha({ cor }: { cor: string }) {
  return <CharacterDot label="" decorativa cor={cor} className="ml-auto" />
}

function ListaSecoes({ itens, ativo, cor }: { itens: readonly ItemSumario[]; ativo: string | null; cor: string }) {
  return (
    <ol className="flex flex-col">
      {itens.map((item) => {
        const atual = item.id === ativo
        return (
          <li key={item.id} className="border-t border-mist-200 first:border-t-0">
            <a
              href={`#${item.id}`}
              aria-current={atual ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault()
                irParaSecao(item.id)
              }}
              className={classeItem}
            >
              <Rotulo texto={item.titulo} atual={atual} />
              {atual && <Bolinha cor={cor} />}
            </a>
          </li>
        )
      })}
    </ol>
  )
}

export function Sumario({ itens, obra, titulo = "Sumário" }: SumarioProps) {
  const { secao } = useEstadoLeitura()
  const livro = obra.tipo === "capitulo" || obra.tipo === "epilogo"
  const cor = corDaObra(obra)
  // A seção vem dos h2 (não dos parágrafos); sem ela, a primeira conta.
  const ativo = secao && itens.some((i) => i.id === secao) ? secao : (itens[0]?.id ?? null)
  if (!livro && itens.length === 0) return null

  return (
    <nav aria-label="Sumário" data-slot="sumario" className="flex flex-col gap-2.5">
      {titulo && (
        <p className="font-serif text-[1.125rem] font-bold uppercase leading-[1.1875rem] tracking-[0.22em]">{titulo}</p>
      )}
      <ProgressoLinha />
      {livro ? (
        <ol className="flex flex-col">
          {CATALOGO.livro.map((cap) => {
            const atual = cap.slug === obra.slug
            const texto = cap.tipo === "epilogo" ? cap.titulo : `${romano(cap.ordem + 1)} · ${cap.titulo}`
            return (
              <li key={cap.slug} className="border-t border-mist-200 first:border-t-0">
                {atual ? (
                  <>
                    <a
                      href="#conteudo"
                      aria-current="location"
                      onClick={(e) => {
                        e.preventDefault()
                        irPara(() => window.scrollTo({ top: 0 }))
                      }}
                      className={classeItem}
                    >
                      <Rotulo texto={texto} atual />
                      <Bolinha cor={cor} />
                    </a>
                    {itens.length > 0 && (
                      <div className="pb-1 pl-4">
                        <ListaSecoes itens={itens} ativo={ativo} cor={cor} />
                      </div>
                    )}
                  </>
                ) : (
                  <Link href={cap.href} className={classeItem}>
                    <Rotulo texto={texto} atual={false} />
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <ListaSecoes itens={itens} ativo={ativo} cor={cor} />
      )}
    </nav>
  )
}
