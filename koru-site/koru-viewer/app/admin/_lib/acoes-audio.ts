"use server"

import type { MapaParagrafos } from "@/lib/contracts"
import { requireAdmin } from "@/lib/auth/require-admin"
import { prepararUploadAudio } from "@/lib/data/audio"
import { isOffline } from "@/lib/offline"
import { revalidatePublicSite } from "@/lib/revalidate"
import type { Resultado } from "./textos"
import { proximaVersaoTeste, publicarTeste, registrarEnvioTeste } from "./audio"

/*
 * Ações da área "Áudio" (AUD-04). O envio vai direto do aparelho para o
 * Storage por TUS (com retomada) usando o endpoint assinado da P6; o servidor
 * só prepara, registra e publica. Mensagens sempre humanas (HEU-05).
 */

const SEM_ACESSO = "Só a autora pode fazer isso. Entre com a sua conta e tente de novo."

export type PreparoEnvio =
  | { modo: "tus"; url: string; caminho: string; versao: number }
  | { modo: "teste"; versao: number }

export async function acaoPrepararAudio(slug: string): Promise<Resultado<PreparoEnvio>> {
  try {
    await requireAdmin()
  } catch {
    return { ok: false, erro: SEM_ACESSO }
  }
  if (isOffline()) return { ok: true, valor: { modo: "teste", versao: proximaVersaoTeste(slug) } }
  const envio = await prepararUploadAudio(slug)
  if (!envio) {
    return { ok: false, erro: "O envio de áudio ainda não está ligado no servidor. Tente de novo mais tarde." }
  }
  return { ok: true, valor: { modo: "tus", ...envio } }
}

export async function acaoAudioEnviado(slug: string, versao: number, nome: string, duracao: number): Promise<Resultado> {
  try {
    await requireAdmin()
  } catch {
    return { ok: false, erro: SEM_ACESSO }
  }
  if (isOffline()) registrarEnvioTeste(slug, versao, nome, duracao)
  // Em produção a P6 registra a faixa ao fim do upload e prepara o arquivo.
  return { ok: true, valor: undefined }
}

/** Publica `versao` (null tira o áudio do ar). Devolve a versão que estava no ar. */
export async function acaoPublicarAudio(
  slug: string,
  versao: number | null,
  mapa: MapaParagrafos | null
): Promise<Resultado<{ anterior: number | null }>> {
  try {
    await requireAdmin()
  } catch {
    return { ok: false, erro: SEM_ACESSO }
  }
  if (isOffline()) {
    const anterior = publicarTeste(slug, versao, mapa)
    return { ok: true, valor: { anterior } }
  }
  // Pedido registrado para a P6/P8: função de contrato `publicarFaixa(slug, versao, mapa)`.
  revalidatePublicSite()
  return { ok: false, erro: "A publicação de áudio ainda não está ligada no servidor. Tente de novo mais tarde." }
}
