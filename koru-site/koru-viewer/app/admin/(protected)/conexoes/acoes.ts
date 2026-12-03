"use server"

import { revalidatePath, revalidateTag } from "next/cache"

import { requireAdmin } from "@/lib/auth/require-admin"
import { writeLocalState } from "@/lib/local-state"
import { revalidatePublicSite } from "@/lib/revalidate"
import { CHAVES_CANAIS, TAG_CANAIS, erroEndereco, urlDoCanal, type CanalComEndereco } from "@/lib/social/canais-regras"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"

/** Salva (ou apaga, com vazio) o endereço do Instagram ou do Substack informado em Conexões. */
export async function salvarEnderecoCanal(
  canal: CanalComEndereco,
  bruto: string
): Promise<{ ok: true; valor: string | null } | { ok: false; erro: string }> {
  await requireAdmin()
  if (canal !== "instagram" && canal !== "substack") return { ok: false, erro: "Canal desconhecido." }
  const erro = erroEndereco(canal, bruto)
  if (erro) return { ok: false, erro }
  const valor = urlDoCanal(canal, bruto)

  const localOk = writeLocalState(CHAVES_CANAIS[canal], valor ?? "")
  let bancoOk = false
  if (supabaseConfigurado()) {
    try {
      const { error } = await createAdminDb()
        .from("site_content")
        .upsert({ key: CHAVES_CANAIS[canal], value: valor ?? "" }, { onConflict: "key" })
      bancoOk = !error
    } catch {
      /* sem banco: vale o arquivo local (só em desenvolvimento) */
    }
  }
  if (!localOk && !bancoOk) return { ok: false, erro: "Não deu para salvar agora. Tente de novo em instantes." }

  try {
    revalidateTag(TAG_CANAIS, { expire: 0 })
  } catch {}
  revalidatePublicSite()
  revalidatePath("/admin/conexoes")
  return { ok: true, valor }
}
