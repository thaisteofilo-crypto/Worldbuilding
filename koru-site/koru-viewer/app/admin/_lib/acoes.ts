"use server"

import type { EstadoEditorial } from "@/lib/contracts"
import { requireAdmin } from "@/lib/auth/require-admin"
import { criarTexto, excluirTexto, mudarEstado, salvarTexto, type Resultado, type TipoNovo } from "./textos"

/*
 * Server Actions da porta "Escrever". Toda ação começa por requireAdmin()
 * (SEG-02) e devolve um resultado com mensagem humana (HEU-05), nunca lança
 * para o cliente.
 */

const SEM_ACESSO = "Só a autora pode fazer isso. Entre com a sua conta e tente de novo."

async function comAdmin<T>(fn: () => Promise<Resultado<T>>): Promise<Resultado<T>> {
  try {
    await requireAdmin()
  } catch {
    return { ok: false, erro: SEM_ACESSO }
  }
  try {
    return await fn()
  } catch {
    return { ok: false, erro: "Algo falhou do nosso lado. Tente de novo em instantes." }
  }
}

export async function acaoSalvar(slug: string, titulo: string, corpo: string) {
  return comAdmin(() => salvarTexto(slug, titulo, corpo))
}

export async function acaoEstado(slug: string, estado: EstadoEditorial, publicarEm: string | null = null) {
  return comAdmin(() => mudarEstado(slug, estado, publicarEm))
}

export async function acaoCriar(tipo: TipoNovo, titulo: string) {
  return comAdmin(() => criarTexto(tipo, titulo))
}

export async function acaoExcluir(slug: string) {
  return comAdmin(() => excluirTexto(slug))
}
