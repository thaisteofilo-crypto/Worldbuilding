import "server-only"

import type { UsoImagem } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"

/*
 * Imagens enviadas pelo admin no modo sem Supabase (KORU_OFFLINE=1, só
 * `next dev`). Fazem o papel do Storage nesta sessão do servidor: o admin
 * grava aqui (app/api/admin/imagens) e o leitor lê daqui (lib/data/images),
 * então a troca de um espaço de imagem aparece no site de ponta a ponta
 * sem banco (IDV-06). Em produção isOffline() é sempre false e nada daqui roda.
 */

export interface ImagemOffline {
  tipo: string
  bytes: Uint8Array
}

interface Estado {
  atuais: Map<string, ImagemOffline>
  arquivadas: Map<string, ImagemOffline>
}

function estado(): Estado {
  const g = globalThis as unknown as { __koruImagensOffline?: Estado }
  return (g.__koruImagensOffline ??= { atuais: new Map(), arquivadas: new Map() })
}

const k = (uso: UsoImagem, chave: string) => `${uso}:${chave}`

export function guardarImagemOffline(uso: UsoImagem, chave: string, img: ImagemOffline) {
  if (!isOffline()) return
  const e = estado()
  const atual = e.atuais.get(k(uso, chave))
  if (atual) e.arquivadas.set(k(uso, chave), atual)
  e.atuais.set(k(uso, chave), img)
}

export function tirarImagemOffline(uso: UsoImagem, chave: string) {
  if (!isOffline()) return
  const e = estado()
  const atual = e.atuais.get(k(uso, chave))
  if (atual) e.arquivadas.set(k(uso, chave), atual)
  e.atuais.delete(k(uso, chave))
}

/** Desfazer: a arquivada volta; sem arquivada, o espaço fica vazio. */
export function restaurarImagemOffline(uso: UsoImagem, chave: string) {
  if (!isOffline()) return
  const e = estado()
  const antes = e.arquivadas.get(k(uso, chave))
  e.arquivadas.delete(k(uso, chave))
  if (antes) e.atuais.set(k(uso, chave), antes)
  else e.atuais.delete(k(uso, chave))
}

export function lerImagemOffline(uso: UsoImagem, chave: string): ImagemOffline | null {
  if (!isOffline()) return null
  return estado().atuais.get(k(uso, chave)) ?? null
}

/** Texto alternativo de um espaço `slot-*` salvo no admin offline (mesmo mapa de app/admin/_lib/imagens.ts). */
export function altOffline(chave: string): string {
  const g = globalThis as unknown as { __korualts?: Map<string, string> }
  return g.__korualts?.get(chave) ?? ""
}

/** Tudo o que está no ar de um uso, por chave (prévia do admin offline). */
export function imagensOfflineDe(uso: UsoImagem): [string, ImagemOffline][] {
  if (!isOffline()) return []
  const prefixo = `${uso}:`
  return [...estado().atuais].filter(([c]) => c.startsWith(prefixo)).map(([c, img]) => [c.slice(prefixo.length), img])
}
