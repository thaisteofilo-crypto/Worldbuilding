"use client"

import * as React from "react"

import type { FaixaAudio, IdParagrafo } from "@/lib/contracts"
import { inicioDoParagrafo, paragrafoNoTempo } from "@/lib/audio/sincronia"
import { track } from "@/lib/analytics/track"
import { paragrafoVisivel } from "@/lib/reading/observador-paragrafos"

/*
 * Store do áudio (AUD-01, AUD-02, AUD-05): um único <audio> no layout do
 * leitor (AudioRoot), fora de `children`, e um estado global lido com
 * useSyncExternalStore. Sem Context, sem biblioteca de estado.
 *
 * Duas noções separadas:
 * - `atual`: a faixa carregada no <audio> (a que toca ou está pausada);
 * - `pagina`: a faixa oferecida pela página de leitura aberta agora.
 * Elas divergem quando a leitora navega com o áudio tocando: o áudio segue,
 * e o "Ouvir" da página nova troca de faixa só com um toque.
 *
 * Regra dura: play() só dentro de um gesto (toque, tecla, botão da tela de
 * bloqueio). Nada toca sozinho, nem a faixa seguinte no fim.
 */

type EstadoAudio = "parado" | "carregando" | "tocando" | "pausado" | "erro" | "fim"

export interface ObraAudio {
  slug: string
  titulo: string
  href: string
}

export interface VizinhaAudio {
  obra: ObraAudio
  /** Faixa publicada da vizinha; null quando ela não tem áudio. */
  faixa: FaixaAudio | null
}

export interface OfertaAudio {
  faixa: FaixaAudio
  obra: ObraAudio
  proxima: VizinhaAudio | null
  anterior: VizinhaAudio | null
}

interface SnapshotAudio {
  atual: OfertaAudio | null
  estado: EstadoAudio
  /** Posição em segundos. */
  t: number
  duracao: number
  velocidade: number
  /** Parágrafo narrado agora (pelo mapa da faixa). */
  paragrafo: IdParagrafo | null
  /** Modo imersivo: marca o parágrafo da voz e a página acompanha. */
  imersivo: boolean
  /** Acompanhamento ligado (desliga com rolagem manual; "Voltar à voz" religa). */
  seguindo: boolean
  /** Faixa oferecida pela página de leitura aberta. */
  pagina: OfertaAudio | null
  /** Há uma página de leitura aberta (com ou sem faixa): o mini-player do mobile funde-se ao Sumário (LEI-05). */
  leitura: boolean
  /** Lugar, dentro do mini-player, onde a página de leitura põe o botão "Sumário". */
  alvoSumario: HTMLElement | null
}

export const VELOCIDADES = [0.75, 1, 1.25, 1.5, 2] as const
const CHAVE_VELOCIDADE = "koru:velocidade"

const INICIAL: SnapshotAudio = {
  atual: null,
  estado: "parado",
  t: 0,
  duracao: 0,
  velocidade: 1,
  paragrafo: null,
  imersivo: false,
  seguindo: false,
  pagina: null,
  leitura: false,
  alvoSumario: null,
}

let snap: SnapshotAudio = INICIAL
const ouvintes = new Set<() => void>()
let el: HTMLAudioElement | null = null
let navegar: ((href: string) => void) | null = null
let buscaPendente: number | null = null
const retomadas = new Map<string, number>()
let marcos = new Set<number>()
let tocouUmaVez = false

function definir(parcial: Partial<SnapshotAudio>) {
  snap = { ...snap, ...parcial }
  ouvintes.forEach((f) => f())
}

export function assinarAudio(f: () => void): () => void {
  ouvintes.add(f)
  return () => {
    ouvintes.delete(f)
  }
}

export function lerAudio(): SnapshotAudio {
  return snap
}

export function useAudio(): SnapshotAudio {
  return React.useSyncExternalStore(assinarAudio, lerAudio, () => INICIAL)
}

/* ─── Ligação com o <audio> ───────────────────────────────────────── */

function limitar(t: number): number {
  const d = el && Number.isFinite(el.duration) && el.duration > 0 ? el.duration : snap.duracao
  return Math.max(0, Math.min(t, d || t))
}

function aoTempo() {
  if (!el || !snap.atual) return
  // Busca inicial ainda não aplicada (antes de loadedmetadata, o <audio>
  // relata 0): ignorar evita o destaque preso em p-1 depois de um seek.
  if (buscaPendente !== null) return
  const t = el.currentTime
  const paragrafo = paragrafoNoTempo(snap.atual.faixa.mapa, t)
  if (Math.abs(t - snap.t) >= 0.2 || paragrafo !== snap.paragrafo) definir({ t, paragrafo })
  const d = snap.duracao
  if (d > 0) {
    for (const marco of [25, 50, 75] as const) {
      if (!marcos.has(marco) && t / d >= marco / 100) {
        marcos.add(marco)
        track({ nome: "audio_progressed", slug: snap.atual.faixa.slug, props: { faixaId: snap.atual.faixa.id, marco } })
      }
    }
  }
}

/**
 * O único <audio> do site (AUD-01). Criado no primeiro uso (a página de
 * leitura monta, ou o primeiro "Ouvir"), fora da árvore do React, e vive a
 * sessão inteira: a navegação client-side não o desmonta. Antes ele vinha
 * com o AudioRoot, que é baixado à parte (PERF-03); um toque em "Ouvir"
 * antes de o AudioRoot chegar caía no vazio (botão "Ouvir" morto). Agora o
 * próprio toque cria o elemento e chama play() no mesmo gesto (AUD-02).
 */
export function garantirElemento(): HTMLAudioElement | null {
  if (el) return el
  if (typeof document === "undefined") return null
  const audio = document.createElement("audio")
  audio.preload = "none"
  audio.hidden = true
  audio.setAttribute("data-slot", "audio")
  // Sem legenda: a transcrição é o próprio texto da página.
  document.body.appendChild(audio)
  ligarElemento(audio)
  return audio
}

/** O AudioRoot passa o router: "Próxima" da tela de bloqueio navega client-side. */
export function definirNavegacao(nav: ((href: string) => void) | null) {
  navegar = nav
}

function ligarElemento(audio: HTMLAudioElement) {
  el = audio
  try {
    const salva = Number(window.localStorage.getItem(CHAVE_VELOCIDADE))
    if ((VELOCIDADES as readonly number[]).includes(salva)) definir({ velocidade: salva })
  } catch {
    // sem armazenamento
  }

  const ev: [keyof HTMLMediaElementEventMap, () => void][] = [
    ["playing", () => {
      definir({ estado: "tocando" })
      if (!tocouUmaVez && snap.atual) {
        tocouUmaVez = true
        track({ nome: "audio_played", slug: snap.atual.faixa.slug, props: { faixaId: snap.atual.faixa.id, t: Math.round(audio.currentTime) } })
      }
    }],
    ["waiting", () => {
      if (!audio.paused) definir({ estado: "carregando" })
    }],
    ["pause", () => {
      if (!audio.ended && snap.atual && snap.estado !== "erro") definir({ estado: "pausado", t: audio.currentTime })
    }],
    ["ended", () => {
      definir({ estado: "fim", t: audio.currentTime })
      if (snap.atual) track({ nome: "audio_completed", slug: snap.atual.faixa.slug, props: { faixaId: snap.atual.faixa.id } })
    }],
    ["error", () => {
      if (snap.atual && audio.getAttribute("src")) definir({ estado: "erro" })
    }],
    ["timeupdate", aoTempo],
    ["seeked", aoTempo],
    ["loadedmetadata", () => {
      if (buscaPendente !== null && Math.abs(audio.currentTime - buscaPendente) > 1) audio.currentTime = buscaPendente
      buscaPendente = null
      if (Number.isFinite(audio.duration) && audio.duration > 0) definir({ duracao: audio.duration })
    }],
    ["durationchange", () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) definir({ duracao: audio.duration })
    }],
  ]
  ev.forEach(([nome, f]) => audio.addEventListener(nome, f))
}

function carregar(oferta: OfertaAudio, inicio: number) {
  if (!el) return
  el.src = oferta.faixa.url
  el.defaultPlaybackRate = snap.velocidade
  el.playbackRate = snap.velocidade
  buscaPendente = inicio > 0 ? inicio : null
  if (inicio > 0) {
    try {
      el.currentTime = inicio
    } catch {
      // aplicado em loadedmetadata
    }
  }
  marcos = new Set()
  tocouUmaVez = false
  definir({
    atual: oferta,
    t: inicio,
    duracao: oferta.faixa.duracao,
    paragrafo: paragrafoNoTempo(oferta.faixa.mapa, inicio),
  })
}

/* ─── Ações (todas disparadas por gesto) ──────────────────────────── */

/**
 * Toca. Sem argumentos: retoma a faixa carregada (ou a da página).
 * Com `oferta`: troca de faixa se for outra. `inicio` posiciona antes.
 */
export function tocar(oferta?: OfertaAudio | null, inicio?: number | null) {
  const alvo = oferta ?? snap.atual ?? snap.pagina
  garantirElemento()
  if (!el || !alvo) return
  if (snap.atual?.faixa.id !== alvo.faixa.id) {
    carregar(alvo, inicio ?? retomadas.get(alvo.faixa.slug) ?? 0)
  } else if (inicio != null) {
    el.currentTime = limitar(inicio)
    definir({ t: inicio, paragrafo: paragrafoNoTempo(alvo.faixa.mapa, inicio) })
  } else if (snap.estado === "fim" || snap.estado === "erro") {
    if (snap.estado === "erro") el.load()
    el.currentTime = 0
  }
  if (el.readyState < 3) definir({ estado: "carregando" })
  const promessa = el.play()
  promessa?.catch((erro: DOMException) => {
    if (erro?.name === "AbortError") return
    definir({ estado: erro?.name === "NotAllowedError" ? "pausado" : "erro" })
  })
}

export function pausar() {
  el?.pause()
}

export function alternar() {
  if (!el) return
  if (snap.estado === "tocando" || snap.estado === "carregando") pausar()
  else tocar()
}

export function buscar(t: number) {
  if (!el || !snap.atual) return
  const alvo = limitar(t)
  el.currentTime = alvo
  definir({ t: alvo, paragrafo: paragrafoNoTempo(snap.atual.faixa.mapa, alvo), estado: snap.estado === "fim" ? "pausado" : snap.estado })
}

export function pular(segundos: number) {
  if (!el) return
  buscar(el.currentTime + segundos)
}

export function ciclarVelocidade() {
  const i = VELOCIDADES.indexOf(snap.velocidade as (typeof VELOCIDADES)[number])
  const velocidade = VELOCIDADES[(i + 1) % VELOCIDADES.length]
  if (el) {
    el.defaultPlaybackRate = velocidade
    el.playbackRate = velocidade
  }
  try {
    window.localStorage.setItem(CHAVE_VELOCIDADE, String(velocidade))
  } catch {
    // sem armazenamento
  }
  definir({ velocidade })
}

/**
 * "Ouvir" da página (LEI-02, AUD-05): se a faixa já está carregada, retoma
 * de onde parou; senão começa na posição de áudio salva (retomada) ou, sem
 * ela, no parágrafo onde a leitura está agora. Do topo do texto, começa do 0.
 */
export function tocarPagina(oferta: OfertaAudio | null = snap.pagina) {
  if (!oferta) return
  if (snap.atual?.faixa.id === oferta.faixa.id) return tocar(oferta)
  const salva = retomadas.get(oferta.faixa.slug)
  if (salva != null) return tocar(oferta, salva)
  const p = typeof window !== "undefined" && window.scrollY > 0 ? paragrafoVisivel() : null
  tocar(oferta, p ? (inicioDoParagrafo(oferta.faixa.mapa, p) ?? 0) : 0)
}

/** "Ouvir daqui": toca a faixa da página a partir do parágrafo. */
export function ouvirDaqui(paragrafo: IdParagrafo) {
  const oferta = snap.pagina
  if (!oferta) return
  const inicio = inicioDoParagrafo(oferta.faixa.mapa, paragrafo)
  tocar(oferta, inicio ?? 0)
}

export function fechar() {
  if (el) {
    el.pause()
    el.removeAttribute("src")
    el.load()
  }
  definir({ atual: null, estado: "parado", t: 0, paragrafo: null, imersivo: false, seguindo: false })
}

export function definirImersivo(ligado: boolean) {
  definir({ imersivo: ligado, seguindo: ligado })
}

/** Rolagem manual: o acompanhamento desliga (o marcador fica). */
export function desviar() {
  if (snap.seguindo) definir({ seguindo: false })
}

export function voltarAVoz() {
  definir({ seguindo: true })
}

/** Toca a faixa vizinha e abre o texto dela (tela de bloqueio, fones). */
function irPara(vizinha: VizinhaAudio | null) {
  if (!vizinha?.faixa) return
  tocar({ faixa: vizinha.faixa, obra: vizinha.obra, proxima: null, anterior: null }, 0)
  navegar?.(vizinha.obra.href)
}

export function irParaProxima() {
  irPara(snap.atual?.proxima ?? null)
}

export function irParaAnterior() {
  irPara(snap.atual?.anterior ?? null)
}

/* ─── Página de leitura ───────────────────────────────────────────── */

/** A página de leitura aberta oferece (ou não) uma faixa. */
export function definirPagina(oferta: OfertaAudio | null) {
  if (oferta) garantirElemento()
  const parcial: Partial<SnapshotAudio> = { pagina: oferta }
  // Faixa carregada pela tela de bloqueio sem vizinhas: completa com as da página.
  if (oferta && snap.atual?.faixa.id === oferta.faixa.id) parcial.atual = oferta
  if (!oferta) parcial.seguindo = false
  definir(parcial)
}

/** A página de leitura monta (true) ou desmonta (false). */
export function definirLeitura(ligada: boolean) {
  if (snap.leitura !== ligada) definir({ leitura: ligada })
}

/** O mini-player do mobile oferece (ou retira) o lugar do "Sumário" (ref callback). */
export function definirAlvoSumario(alvo: HTMLElement | null) {
  if (snap.alvoSumario !== alvo) definir({ alvoSumario: alvo })
}

/** Posição de áudio salva (retomada): usada no primeiro "Ouvir" da faixa. */
export function definirRetomadaAudio(slug: string, t: number | null) {
  if (t && t > 0) retomadas.set(slug, t)
}

/** Posição atual do áudio, se a faixa carregada é da obra. */
export function tempoDaObra(slug: string): number | null {
  if (!el || snap.atual?.faixa.slug !== slug) return retomadas.get(slug) ?? null
  return el.currentTime
}
