"use client"

import * as React from "react"

import type { IdParagrafo } from "@/lib/contracts"

/*
 * Estado vivo da leitura (LEI-06, LEI-07, LEI-02, ANL-01).
 *
 * Um IntersectionObserver sobre os parágrafos p-N do texto (rolagem do
 * documento, nunca de contêiner interno) alimenta um store único:
 * parágrafo no topo, parágrafo mais distante visto, seção ativa do
 * sumário e a fração lida. Sumário, linha de progresso, retomada,
 * "Ouvir daqui" e eventos leem daqui; ninguém mede rolagem por conta própria.
 */

interface EstadoLeitura {
  /** Obra.slug da página de leitura montada; null fora da leitura. */
  slug: string | null
  /** Quantidade de parágrafos p-N no texto. */
  total: number
  /** Índice (0-based) do parágrafo no topo da tela; -1 antes do texto. */
  atual: number
  /** Maior índice já visto nesta visita. */
  maisDistante: number
  /** id do h2 da seção onde está o parágrafo atual. */
  secao: string | null
  /** Fração lida, 0–1 (só para a linha do sumário; nunca vira número na tela). */
  progresso: number
  /** O bloco final ("Próximo") está na tela. */
  noFim: boolean
}

const VAZIO: EstadoLeitura = {
  slug: null,
  total: 0,
  atual: -1,
  maisDistante: -1,
  secao: null,
  progresso: 0,
  noFim: false,
}

let estado: EstadoLeitura = VAZIO
const ouvintes = new Set<() => void>()

function publicar(parcial: Partial<EstadoLeitura>) {
  let mudou = false
  for (const k of Object.keys(parcial) as (keyof EstadoLeitura)[]) {
    if (estado[k] !== parcial[k]) {
      mudou = true
      break
    }
  }
  if (!mudou) return
  estado = { ...estado, ...parcial }
  ouvintes.forEach((f) => f())
}

export function assinarLeitura(f: () => void): () => void {
  ouvintes.add(f)
  return () => {
    ouvintes.delete(f)
  }
}

export function lerEstadoLeitura(): EstadoLeitura {
  return estado
}

export function useEstadoLeitura(): EstadoLeitura {
  return React.useSyncExternalStore(assinarLeitura, lerEstadoLeitura, () => VAZIO)
}

/* ─── Consultas ao DOM do texto ───────────────────────────────────── */

let raizAtual: HTMLElement | null = null

/** Parágrafos p-N do texto montado, na ordem. */
export function paragrafosDoTexto(): HTMLElement[] {
  if (!raizAtual) return []
  return Array.from(raizAtual.querySelectorAll<HTMLElement>('p[id^="p-"]'))
}

/** Altura ocupada pelo cabeçalho fixo (0 se ele estiver escondido). */
export function alturaDoTopo(): number {
  const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')
  if (!header) return 0
  const r = header.getBoundingClientRect()
  return Math.max(0, r.bottom)
}

/**
 * Parágrafo visível mais acima ("Ouvir daqui", retomada): o primeiro cujo
 * corpo ainda aparece abaixo do cabeçalho.
 */
export function paragrafoVisivel(): IdParagrafo | null {
  const topo = alturaDoTopo()
  for (const p of paragrafosDoTexto()) {
    const r = p.getBoundingClientRect()
    if (r.bottom - Math.min(r.height / 2, 24) > topo) return p.id as IdParagrafo
  }
  return null
}

/** Rola até o parágrafo, alinhando o topo dele logo abaixo do cabeçalho. */
export function rolarAteParagrafo(id: string, suave = false): boolean {
  const el = document.getElementById(id)
  if (!el) return false
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ block: "start", behavior: suave && !reduzido ? "smooth" : "auto" })
  return true
}

/* ─── Observador ──────────────────────────────────────────────────── */

const HEADER_PX = 56

/**
 * Liga o observador ao texto dentro de `raiz`. Montado uma vez pela
 * LeituraShell (via CromoLeitura). Devolve a limpeza.
 */
export function observarParagrafos(raiz: HTMLElement, slug: string): () => void {
  raizAtual = raiz
  const ps = paragrafosDoTexto()
  const total = ps.length
  const indice = new Map<Element, number>(ps.map((p, i) => [p, i]))

  // Seção ativa: o último h2[id] cujo topo já passou da linha de leitura
  // (logo abaixo do cabeçalho). Independe de parágrafos, para que partes
  // feitas de tabelas também acendam o item certo. Antes do primeiro h2,
  // o primeiro item.
  // M8-HIE-01: blocos `largo` da LeituraShell (carrosséis da /mundo) ficam
  // fora da coluna, antes dela; os h2 deles também contam, na ordem do DOM.
  const shell = raiz.closest<HTMLElement>('[data-slot="leitura-shell"]')
  const titulos = shell
    ? Array.from(shell.querySelectorAll<HTMLElement>("h2[id]")).filter(
        (h) => raiz.contains(h) || (h.compareDocumentPosition(raiz) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
      )
    : Array.from(raiz.querySelectorAll<HTMLElement>("h2[id]"))
  const secaoAtual = (): string | null => {
    if (titulos.length === 0) return null
    // LEI-07: a seção acende quando o título chega à metade de cima da área
    // de leitura (não só a 160px do topo), para que "IV" no meio da tela já
    // seja o item atual.
    const topo = Math.max(alturaDoTopo(), HEADER_PX)
    const linha = topo + (window.innerHeight - topo) * 0.45
    let achado = titulos[0].id
    for (const h of titulos) {
      if (h.getBoundingClientRect().top <= linha) achado = h.id
      else break
    }
    return achado
  }

  const visiveis = new Set<number>()
  let maisDistante = -1

  const recalcular = () => {
    let atual: number
    if (visiveis.size > 0) {
      atual = Math.min(...visiveis)
    } else {
      // Nenhum parágrafo na tela (capa, respiro, fim): decide pela posição.
      atual = -1
      for (let i = 0; i < total; i++) {
        if (ps[i].getBoundingClientRect().top < HEADER_PX) atual = i
        else break
      }
    }
    const maisBaixo = visiveis.size > 0 ? Math.max(...visiveis) : atual
    maisDistante = Math.max(maisDistante, maisBaixo)
    const progresso = total === 0 || atual < 0 ? 0 : visiveis.has(total - 1) || atual === total - 1 ? 1 : (atual + 1) / total
    publicar({
      atual,
      maisDistante,
      secao: secaoAtual(),
      progresso,
    })
  }

  publicar({ ...VAZIO, slug, total, secao: secaoAtual() })

  // A seção também muda onde não há parágrafo (tabelas): segue a rolagem.
  let quadroSecao = 0
  const aoRolarSecao = () => {
    cancelAnimationFrame(quadroSecao)
    quadroSecao = requestAnimationFrame(() => {
      const secao = secaoAtual()
      if (secao !== estado.secao) publicar({ secao })
    })
  }
  window.addEventListener("scroll", aoRolarSecao, { passive: true })

  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const i = indice.get(e.target)
        if (i === undefined) continue
        if (e.isIntersecting) visiveis.add(i)
        else visiveis.delete(i)
      }
      recalcular()
    },
    { rootMargin: `-${HEADER_PX}px 0px 0px 0px`, threshold: 0 }
  )
  ps.forEach((p) => io.observe(p))

  const fim = document.querySelector('[data-slot="fim-de-texto"]')
  const ioFim = new IntersectionObserver((entradas) => {
    publicar({ noFim: entradas.some((e) => e.isIntersecting) })
  })
  if (fim) ioFim.observe(fim)

  return () => {
    cancelAnimationFrame(quadroSecao)
    window.removeEventListener("scroll", aoRolarSecao)
    io.disconnect()
    ioFim.disconnect()
    if (raizAtual === raiz) raizAtual = null
    publicar(VAZIO)
  }
}
