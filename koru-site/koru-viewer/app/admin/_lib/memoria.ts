import "server-only"

import type { EstadoEditorial, MapaParagrafos, TipoObra, UsoImagem } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"

/*
 * Memória do modo de desenvolvimento (KORU_OFFLINE=1, nunca em produção).
 *
 * Enquanto o Supabase novo não tem chaves, os stubs da P6 devolvem "não
 * gravou". Para a autora (e os testes) verem o fluxo inteiro do admin em
 * `next dev`, as mudanças ficam nesta memória do processo: nada é escrito em
 * content/ nem no banco. Reiniciar o servidor zera tudo.
 */

export interface TextoCriado {
  slug: string
  tipo: TipoObra
  titulo: string
  criadoEm: string
}

export interface AudioMemoria {
  versao: number
  nome: string
  duracao: number
  publicada: boolean
  mapa: MapaParagrafos | null
  enviadoEm: string
}

export interface ImagemMemoria {
  nome: string
  arquivada: boolean
  em: string
}

interface Memoria {
  estados: Map<string, { estado: EstadoEditorial; publicarEm: string | null; em: string }>
  corpos: Map<string, { titulo: string; corpo: string }>
  criados: Map<string, TextoCriado>
  excluidos: Set<string>
  audios: Map<string, AudioMemoria[]>
  imagens: Map<string, ImagemMemoria>
  home: Map<string, string>
  conversasVisiveis: Set<string>
}

const CHAVE = Symbol.for("koru.admin.memoria")
type GlobalComMemoria = typeof globalThis & { [CHAVE]?: Memoria }

/** A memória do processo. Lança fora do modo offline (proteção dupla). */
export function memoria(): Memoria {
  if (!isOffline()) throw new Error("Memória de desenvolvimento usada fora do modo offline.")
  const g = globalThis as GlobalComMemoria
  g[CHAVE] ??= {
    estados: new Map(),
    corpos: new Map(),
    criados: new Map(),
    excluidos: new Set(),
    audios: new Map(),
    imagens: new Map(),
    home: new Map(),
    conversasVisiveis: new Set(),
  }
  return g[CHAVE]
}

export function chaveImagem(uso: UsoImagem, chave: string) {
  return `${uso}:${chave}`
}
