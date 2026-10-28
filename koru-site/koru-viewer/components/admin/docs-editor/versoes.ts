/**
 * Histórico de versões do editor (ADM-05).
 *
 * Guardado neste aparelho (localStorage), por texto. Uma versão nova entra
 * ao abrir o texto, a cada 5 minutos de escrita, antes de restaurar e ao
 * publicar. Restaurar também guarda a versão atual, então nada se perde.
 */

export interface Versao {
  id: string
  em: string
  motivo: 'abertura' | 'escrita' | 'antes de restaurar' | 'publicação'
  raw: string
  palavras: number
}

const LIMITE = 40
const INTERVALO_MS = 5 * 60 * 1000

function chave(caminho: string) {
  return `koru.versoes.${caminho}`
}

export function listarVersoes(caminho: string): Versao[] {
  try {
    const v = JSON.parse(localStorage.getItem(chave(caminho)) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function gravar(caminho: string, versoes: Versao[]) {
  let lista = versoes.slice(0, LIMITE)
  // Se o aparelho ficar sem espaço, descarta as mais antigas até caber.
  while (lista.length) {
    try {
      localStorage.setItem(chave(caminho), JSON.stringify(lista))
      return
    } catch {
      lista = lista.slice(0, Math.max(1, Math.floor(lista.length / 2)))
      if (lista.length === 1) {
        try { localStorage.setItem(chave(caminho), JSON.stringify(lista)) } catch { /* sem espaço */ }
        return
      }
    }
  }
}

export function guardarVersao(
  caminho: string,
  raw: string,
  palavras: number,
  motivo: Versao['motivo'],
  { forcar = false } = {},
): boolean {
  const versoes = listarVersoes(caminho)
  const ultima = versoes[0]
  if (ultima && ultima.raw === raw) return false
  if (!forcar && motivo === 'escrita' && ultima && Date.now() - Date.parse(ultima.em) < INTERVALO_MS) return false
  const nova: Versao = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    em: new Date().toISOString(),
    motivo,
    raw,
    palavras,
  }
  gravar(caminho, [nova, ...versoes])
  return true
}

/** Rascunho de segurança: o que ainda não chegou ao servidor. */
export function guardarRascunhoLocal(caminho: string, raw: string) {
  try { localStorage.setItem(`koru.rascunho.${caminho}`, JSON.stringify({ raw, em: new Date().toISOString() })) } catch { /* ignore */ }
}
export function lerRascunhoLocal(caminho: string): { raw: string; em: string } | null {
  try { return JSON.parse(localStorage.getItem(`koru.rascunho.${caminho}`) ?? 'null') } catch { return null }
}
export function apagarRascunhoLocal(caminho: string) {
  try { localStorage.removeItem(`koru.rascunho.${caminho}`) } catch { /* ignore */ }
}
