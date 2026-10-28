/*
 * Contratos congelados da onda 1 (BACKLOG-EXECUCAO §0, regra 2).
 *
 * Tipos que cruzam pacotes. Os donos (P1–P7) implementam atrás destas formas
 * sem mudar a assinatura; mudança de contrato só na P8.
 * Este arquivo só tem tipos: nada de runtime aqui.
 */

import type { CharacterSlug } from "./characters"

/* ─── Obras e catálogo ─────────────────────────────────────────────── */

/** Tipo editorial de uma obra navegável pela leitora. */
export type TipoObra = "capitulo" | "epilogo" | "conto" | "biblia" | "mundo"

/** Estados editoriais exibidos na interface (HEU-05, ADM-02). */
export type EstadoEditorial = "rascunho" | "agendado" | "no_ar" | "arquivado"

/**
 * Uma obra do catálogo canônico (livro, contos, bíblia, Mundo).
 * `slug` é a chave estável do catálogo, no formato "<secao>/<slug-da-rota>":
 * "livro/01", "livro/epilogo", "contos/amara", "biblia/parte-03", "mundo".
 */
export interface Obra {
  slug: string
  tipo: TipoObra
  titulo: string
  /** Rota pública, ex.: "/livro/01". */
  href: string
  /** Caminho do markdown em content/ (null para "mundo"). */
  caminho: string | null
  /** Personagem dono da cor (contos); null quando a cor é da obra. */
  personagem: CharacterSlug | null
  /** Cores A e B da capa granulada (valores `var(--color-*)`). */
  cores: readonly [string, string]
  /** Posição na ordem canônica da seção (0-based). */
  ordem: number
}

/** Obra acrescida do estado editorial vindo do banco (P6). */
export interface ObraPublicavel extends Obra {
  estado: EstadoEditorial
  /** ISO 8601, só quando `estado === "agendado"`. */
  publicarEm: string | null
}

/* ─── Progresso de leitura ─────────────────────────────────────────── */

/** Âncora estável de parágrafo, gerada pelo MDX da P2: "p-1", "p-2"... */
export type IdParagrafo = `p-${number}`

export interface ProgressoLeitura {
  /** Chave do catálogo (Obra.slug). */
  slug: string
  /** Parágrafo mais recente visível. */
  paragrafo: IdParagrafo
  /** Fração lida, 0–1. Nunca é mostrada à leitora (LEI-05). */
  pct: number
  /** Posição do áudio em segundos, se havia áudio tocando. */
  audioT: number | null
  /** ISO 8601. O mais recente entre localStorage e banco vence. */
  atualizadoEm: string
}

/* ─── Áudio ────────────────────────────────────────────────────────── */

/** Intervalo de um parágrafo na faixa, em segundos. */
export interface TrechoParagrafo {
  paragrafo: IdParagrafo
  inicio: number
  fim: number
}

/** Mapa ordenado parágrafo → tempo (AUD-05). */
export type MapaParagrafos = readonly TrechoParagrafo[]

export interface FaixaAudio {
  id: string
  /** Chave do catálogo (Obra.slug). */
  slug: string
  /** Signed URL de leitura (P6), válida por ~6 h. */
  url: string
  mime: "audio/mp4" | "audio/mpeg" | "audio/aac"
  /** Duração em segundos. */
  duracao: number
  versao: number
  publicada: boolean
  mapa: MapaParagrafos | null
}

/* ─── Analytics (taxonomia de ANL-01) ──────────────────────────────── */

export type NomeEvento =
  | "page_viewed"
  | "reading_started"
  | "reading_progressed"
  | "reading_completed"
  | "audio_played"
  | "audio_progressed"
  | "audio_completed"
  | "heartbeat"
  | "next_clicked"
  | "web_vital"

interface EventoBase<N extends NomeEvento, P> {
  nome: N
  /** UUID do cliente; deduplicado no servidor. */
  eventId: string
  /** Chave do catálogo quando o evento é de uma obra. */
  slug: string | null
  /** ISO 8601 do cliente. */
  em: string
  props: P
}

export type EventoLeitura =
  | EventoBase<
      "page_viewed",
      {
        path: string
        referrerHost: string | null
        utmSource: string | null
        utmMedium: string | null
        utmCampaign: string | null
      }
    >
  | EventoBase<"reading_started", Record<string, never>>
  | EventoBase<"reading_progressed", { marco: 25 | 50 | 75; paragrafo: IdParagrafo }>
  | EventoBase<"reading_completed", { segundosAtivos: number }>
  | EventoBase<"audio_played", { faixaId: string; t: number }>
  | EventoBase<"audio_progressed", { faixaId: string; marco: 25 | 50 | 75 }>
  | EventoBase<"audio_completed", { faixaId: string }>
  | EventoBase<"heartbeat", { segundosAtivos: number }>
  | EventoBase<"next_clicked", { destino: string }>
  | EventoBase<"web_vital", { nome: "LCP" | "INP" | "CLS" | "FCP" | "TTFB"; valor: number }>

/** Payload de `track()` sem os campos que o cliente preenche sozinho. */
export type EventoParaTrack = {
  [N in NomeEvento]: {
    nome: N
    slug?: string | null
    props: Extract<EventoLeitura, { nome: N }>["props"]
  }
}[NomeEvento]

/* ─── Painel "Leitoras" (ANL-03) ───────────────────────────────────── */

export type PeriodoLeitoras = "hoje" | "7d" | "30d"

export interface FunilObra {
  slug: string
  titulo: string
  personagem: CharacterSlug | null
  abriram: number
  comecaram: number
  metade: number
  terminaram: number
  ouviram: number
}

export interface AbandonoParagrafo {
  paragrafo: IdParagrafo
  /** Leitoras cujo parágrafo mais distante foi este. */
  pararamAqui: number
}

export interface ResumoLeitoras {
  periodo: PeriodoLeitoras
  entraram: number
  leram: number
  terminaram: number
  voltaram: number
  obras: FunilObra[]
  /** No máximo 5 origens, em ordem decrescente. */
  origens: { origem: string; visitas: number }[]
  /** ISO 8601 da última atualização das views materializadas. */
  atualizadoEm: string | null
}

/* ─── Saúde do site (ADM-04) ───────────────────────────────────────── */

export type ProblemaSaude =
  | "banco_fora"
  | "keepalive_atrasado"
  | "falha_audio"
  | "falha_ingestao"
  | "violacao_csp"
  | "falha_ia"
  | "agendamento_atrasado"

export interface EstadoSaude {
  ok: boolean
  /** Frase humana pronta para a linha de estado ("Tudo no ar" quando ok). */
  mensagem: string
  /** Uma ação de correção quando há problema. */
  acao: { rotulo: string; href: string } | null
  problemas: ProblemaSaude[]
  ultimaPublicacao: string | null
  ultimoKeepalive: string | null
  verificadoEm: string
}

/* ─── Imagens (P6 substitui lib/banners.ts) ────────────────────────── */

export type UsoImagem = "capa" | "personagem" | "home" | "galeria"

export interface ImagemObra {
  url: string
  alt: string
  largura: number
  altura: number
}
