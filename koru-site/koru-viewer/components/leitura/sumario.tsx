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
 *   a seção. Dentro do sheet o toque também fecha o sheet (evento
 *   "koru:sumario-escolha"), e a seção fica no topo.
 * - `titulo=""` esconde o título (o sheet já tem o dele).
 * - Lei de Hick e agrupamento (R6: PAR-06, HIE-02): nenhuma lista com mais
 *   de 7 escolhas. Listas maiores viram grupos de até 7, de tamanhos
 *   parecidos, cada um com um rótulo que diz o que tem dentro ("Capítulos I
 *   a VII", "Seções 1 a 4"). No livro, capítulo ainda não liberado
 *   (`publicado: false` no contrato de navegação) vai para "Em breve", sem
 *   link (FLX-01: nada de link para o que não está no ar). Espaço entre
 *   grupos (24px) ≥ 2× o espaço dentro do grupo (rótulo → lista: 4px).
 * - Os títulos chegam em caixa de frase (itensDoSumario/caixaDeFrase, em
 *   components/koru/content-utils.ts): o sumário repete o texto como está.
 */

import * as React from "react"
import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { useEstadoLeitura } from "@/lib/reading/observador-paragrafos"
import { PontoCor } from "@/components/koru/ponto-cor"
import { ProgressoLinha } from "@/components/leitura/progresso-linha"
import type { ItemSumario } from "@/components/leitura/leitura-shell"
import { useNavegacaoLeitura, type CapituloSumario } from "@/components/leitura/navegacao-leitura"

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

/** No máximo 7 escolhas por grupo (PAR-06). */
export const MAX_GRUPO = 7

/** Divide em grupos de até 7, de tamanhos parecidos (8 → 4 + 4; 13 → 7 + 6). */
export function emGrupos<T>(lista: readonly T[]): T[][] {
  if (lista.length <= MAX_GRUPO) return [[...lista]]
  const n = Math.ceil(lista.length / MAX_GRUPO)
  const tam = Math.ceil(lista.length / n)
  const grupos: T[][] = []
  for (let i = 0; i < lista.length; i += tam) grupos.push(lista.slice(i, i + tam))
  return grupos
}

/** `publicado` é opcional no contrato de navegação: sem ele, o capítulo conta como no ar. */
const liberado = (cap: CapituloSumario) => (cap as CapituloSumario & { publicado?: boolean }).publicado !== false
const ehEpilogo = (cap: CapituloSumario) => cap.slug.endsWith("/epilogo")
const numeral = (cap: CapituloSumario) => cap.texto.split(" · ")[0]

/** "Capítulos I a VII", "Capítulos VIII a XII e Epílogo", "Epílogo". */
export function rotuloCapitulos(caps: readonly CapituloSumario[]): string {
  const numerados = caps.filter((c) => !ehEpilogo(c))
  const epilogo = caps.some(ehEpilogo)
  if (numerados.length === 0) return "Epílogo"
  const de = numeral(numerados[0])
  const ate = numeral(numerados[numerados.length - 1])
  const base = numerados.length === 1 ? `Capítulo ${de}` : `Capítulos ${de} a ${ate}`
  return epilogo ? `${base} e Epílogo` : base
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
  return <PontoCor cor={cor} className="ml-auto" />
}

/** Um grupo com rótulo; sem rótulo (lista curta), só a lista. */
function Grupo({ rotulo, children }: { rotulo: string | null; children: React.ReactNode }) {
  const id = React.useId()
  if (!rotulo) return <>{children}</>
  return (
    <div role="group" aria-labelledby={id} data-slot="sumario-grupo" className="flex flex-col gap-1">
      <p id={id} className="font-sans text-leitura-rotulo uppercase text-ink">
        {rotulo}
      </p>
      {children}
    </div>
  )
}

function ListaSecoes({ itens, ativo, cor }: { itens: readonly ItemSumario[]; ativo: string | null; cor: string }) {
  const grupos = emGrupos(itens)
  const blocos = grupos.map((grupo, g) => {
    const de = grupos.slice(0, g).reduce((n, x) => n + x.length, 0) + 1
    return { grupo, de, ate: de + grupo.length - 1 }
  })
  return (
    <div className="flex flex-col gap-6">
      {blocos.map(({ grupo, de, ate }) => (
        <Grupo key={de} rotulo={blocos.length > 1 ? `Seções ${de} a ${ate}` : null}>
          <ol start={de} className="flex flex-col">
            {grupo.map((item) => {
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
        </Grupo>
      ))}
    </div>
  )
}

interface ItemCapituloProps {
  cap: CapituloSumario
  obra: Obra
  itens: readonly ItemSumario[]
  ativo: string | null
  cor: string
}

function ItemCapitulo({ cap, obra, itens, ativo, cor }: ItemCapituloProps) {
  if (cap.slug === obra.slug) {
    return (
      <li className="border-t border-mist-200 first:border-t-0">
        <a
          href="#conteudo"
          aria-current="location"
          onClick={(e) => {
            e.preventDefault()
            irPara(() => window.scrollTo({ top: 0 }))
          }}
          className={classeItem}
        >
          <Rotulo texto={cap.texto} atual />
          <Bolinha cor={cor} />
        </a>
        {itens.length > 0 && (
          <div className="pb-1 pl-4">
            <ListaSecoes itens={itens} ativo={ativo} cor={cor} />
          </div>
        )}
      </li>
    )
  }
  if (!liberado(cap)) {
    // FLX-01: ainda não está no ar: o nome aparece, sem link.
    return (
      <li className="border-t border-mist-200 first:border-t-0">
        <span className={classeItem}>{cap.texto}</span>
      </li>
    )
  }
  return (
    <li className="border-t border-mist-200 first:border-t-0">
      <Link href={cap.href} className={classeItem}>
        <Rotulo texto={cap.texto} atual={false} />
      </Link>
    </li>
  )
}

function ListaCapitulos({ capitulos, ...resto }: Omit<ItemCapituloProps, "cap"> & { capitulos: readonly CapituloSumario[] }) {
  const noAr = emGrupos(capitulos.filter(liberado)).filter((g) => g.length > 0)
  const breve = emGrupos(capitulos.filter((c) => !liberado(c))).filter((g) => g.length > 0)
  const blocos = [
    ...noAr.map((caps) => ({
      caps,
      rotulo: noAr.length > 1 ? rotuloCapitulos(caps) : breve.length > 0 ? "Já liberados" : null,
    })),
    ...breve.map((caps) => ({
      caps,
      rotulo: breve.length > 1 ? `Em breve · ${rotuloCapitulos(caps).toLocaleLowerCase("pt-BR")}` : "Em breve",
    })),
  ]
  return (
    <div className="flex flex-col gap-6">
      {blocos.map((bloco) => (
        <Grupo key={bloco.caps[0].slug} rotulo={bloco.rotulo}>
          <ol className="flex flex-col">
            {bloco.caps.map((cap) => (
              <ItemCapitulo key={cap.slug} cap={cap} {...resto} />
            ))}
          </ol>
        </Grupo>
      ))}
    </div>
  )
}

export function Sumario({ itens, obra, titulo = "Sumário" }: SumarioProps) {
  const { secao } = useEstadoLeitura()
  const livro = obra.tipo === "capitulo" || obra.tipo === "epilogo"
  const { cor, capitulos } = useNavegacaoLeitura()
  // A seção vem dos h2 (não dos parágrafos); sem ela, a primeira conta.
  const ativo = secao && itens.some((i) => i.id === secao) ? secao : (itens[0]?.id ?? null)
  if (!livro && itens.length === 0) return null

  return (
    <nav aria-label="Sumário" data-slot="sumario" className="flex flex-col gap-2.5">
      {titulo && <p className="font-sans text-leitura-rotulo uppercase">{titulo}</p>}
      <ProgressoLinha />
      {livro ? (
        <ListaCapitulos capitulos={capitulos} obra={obra} itens={itens} ativo={ativo} cor={cor} />
      ) : (
        <ListaSecoes itens={itens} ativo={ativo} cor={cor} />
      )}
    </nav>
  )
}
