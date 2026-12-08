/*
 * Histórico da página /conversar: as conversas DESTA pessoa, guardadas no
 * aparelho (localStorage). Toda leitura e escrita vai em try/catch: aba
 * privada, cota cheia ou armazenamento bloqueado deixam o histórico só na
 * memória, sem quebrar a página.
 *
 * Módulo comum (sem "use client"): chamado só de dentro de componentes cliente.
 */

import type { MensagemConversa } from "@/lib/chat/conversa-api"

export const CHAVE_CONVERSAS = "koru:conversas:v1"
/** Guarda as mais recentes; as mais velhas saem. */
const MAXIMO = 50

export interface ConversaGuardada {
  id: string
  /** A 1ª pergunta. */
  titulo: string
  criadaEm: number
  atualizadaEm: number
  mensagens: MensagemConversa[]
  /** Quando foi arquivada (sai dos grupos por data). Ausente = ativa; dados antigos não têm. */
  arquivadaEm?: number
}

function valida(c: unknown): c is ConversaGuardada {
  if (!c || typeof c !== "object") return false
  const v = c as Partial<ConversaGuardada>
  return (
    typeof v.id === "string" &&
    typeof v.titulo === "string" &&
    typeof v.criadaEm === "number" &&
    typeof v.atualizadaEm === "number" &&
    (v.arquivadaEm === undefined || typeof v.arquivadaEm === "number") &&
    Array.isArray(v.mensagens) &&
    v.mensagens.every(
      (m) => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string"
    )
  )
}

export function lerConversas(): ConversaGuardada[] {
  try {
    const bruto = JSON.parse(window.localStorage.getItem(CHAVE_CONVERSAS) ?? "[]") as unknown
    if (!Array.isArray(bruto)) return []
    return bruto.filter(valida).sort((a, b) => b.atualizadaEm - a.atualizadaEm)
  } catch {
    return []
  }
}

/** Insere ou atualiza (pelo id) e devolve a lista nova, mais recente primeiro. */
export function guardarConversa(conversa: ConversaGuardada, atuais: ConversaGuardada[]): ConversaGuardada[] {
  const lista = [conversa, ...atuais.filter((c) => c.id !== conversa.id)]
    .sort((a, b) => b.atualizadaEm - a.atualizadaEm)
    .slice(0, MAXIMO)
  try {
    window.localStorage.setItem(CHAVE_CONVERSAS, JSON.stringify(lista))
  } catch {
    /* sem armazenamento: o histórico vive só nesta visita */
  }
  return lista
}

function gravar(lista: ConversaGuardada[]): ConversaGuardada[] {
  try {
    window.localStorage.setItem(CHAVE_CONVERSAS, JSON.stringify(lista))
  } catch {
    /* sem armazenamento: a mudança vale só nesta visita */
  }
  return lista
}

/** Marca como arquivada (sai de Hoje/7 dias/Mais antigas, vai para "Arquivadas"). */
export function arquivarConversa(id: string, atuais: ConversaGuardada[], agora = Date.now()): ConversaGuardada[] {
  return gravar(atuais.map((c) => (c.id === id ? { ...c, arquivadaEm: agora } : c)))
}

/** Volta para os grupos por data. */
export function desarquivarConversa(id: string, atuais: ConversaGuardada[]): ConversaGuardada[] {
  return gravar(
    atuais.map((c) => {
      if (c.id !== id) return c
      const ativa: ConversaGuardada = { ...c }
      delete ativa.arquivadaEm
      return ativa
    })
  )
}

/** Tira do aparelho de vez. */
export function apagarConversa(id: string, atuais: ConversaGuardada[]): ConversaGuardada[] {
  return gravar(atuais.filter((c) => c.id !== id))
}

export function novoIdConversa(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }
}

export interface GrupoConversas {
  rotulo: "Hoje" | "Últimos 7 dias" | "Mais antigas"
  itens: ConversaGuardada[]
}

/** Agrupa por "Hoje", "Últimos 7 dias" e "Mais antigas" (dia do aparelho). Arquivadas ficam de fora. */
export function agruparPorData(lista: ConversaGuardada[], agora = Date.now()): GrupoConversas[] {
  const inicioHoje = new Date(agora)
  inicioHoje.setHours(0, 0, 0, 0)
  const hoje = inicioHoje.getTime()
  const semana = hoje - 6 * 24 * 60 * 60 * 1000
  const grupos: GrupoConversas[] = [
    { rotulo: "Hoje", itens: [] },
    { rotulo: "Últimos 7 dias", itens: [] },
    { rotulo: "Mais antigas", itens: [] },
  ]
  for (const c of lista) {
    if (c.arquivadaEm !== undefined) continue
    const g = c.atualizadaEm >= hoje ? 0 : c.atualizadaEm >= semana ? 1 : 2
    grupos[g].itens.push(c)
  }
  return grupos.filter((g) => g.itens.length > 0)
}

/** As arquivadas, a arquivada mais recentemente primeiro. */
export function conversasArquivadas(lista: ConversaGuardada[]): ConversaGuardada[] {
  return lista
    .filter((c) => c.arquivadaEm !== undefined)
    .sort((a, b) => (b.arquivadaEm ?? 0) - (a.arquivadaEm ?? 0))
}
