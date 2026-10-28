"use server"

import type { MapaParagrafos } from "@/lib/contracts"
import { requireAdmin } from "@/lib/auth/require-admin"
import { finalizarUploadAudio, prepararUploadAudio, publicarFaixa } from "@/lib/data/audio"
import { isOffline } from "@/lib/offline"
import { revalidatePublicSite } from "@/lib/revalidate"
import type { Resultado } from "./textos"
import { proximaVersaoTeste, publicarTeste, registrarEnvioTeste } from "./audio"

/*
 * Ações da área "Áudio" (AUD-04). O envio vai direto do aparelho para o
 * Storage (padrão até 6 MB, TUS com retomada acima) com o token da sessão; o servidor
 * só prepara, registra e publica. Mensagens sempre humanas (HEU-05).
 */

const SEM_ACESSO = "Só a autora pode fazer isso. Entre com a sua conta e tente de novo."

type PreparoEnvio =
  | { modo: "tus"; url: string; caminho: string; versao: number }
  | { modo: "teste"; versao: number }

export async function acaoPrepararAudio(
  slug: string,
  mime: "audio/mp4" | "audio/mpeg" | "audio/wav" = "audio/mp4"
): Promise<Resultado<PreparoEnvio>> {
  try {
    await requireAdmin()
  } catch {
    return { ok: false, erro: SEM_ACESSO }
  }
  if (isOffline()) return { ok: true, valor: { modo: "teste", versao: proximaVersaoTeste(slug) } }
  const envio = await prepararUploadAudio(slug, mime === "audio/mpeg" || mime === "audio/wav" ? mime : "audio/mp4")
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
  if (isOffline()) {
    registrarEnvioTeste(slug, versao, nome, duracao)
    return { ok: true, valor: undefined }
  }
  // Confere o arquivo no Storage (M4A faststart, ≤ 200 MB) e marca "pronto".
  const conferido = await finalizarUploadAudio(slug, versao, duracao)
  return conferido.ok ? { ok: true, valor: undefined } : { ok: false, erro: conferido.mensagem }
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
  const feito = await publicarFaixa(slug, versao, mapa)
  if (!feito.ok) {
    return { ok: false, erro: "Não deu para mudar o áudio agora. Tente de novo em instantes." }
  }
  revalidatePublicSite()
  return { ok: true, valor: { anterior: feito.anterior } }
}
