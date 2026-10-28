import "server-only"

import fs from "fs"

import { deleteContentFile, isGitHubConfigured } from "@/lib/github-writer"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import type { Resultado } from "./textos"

/*
 * HEU-03: o ÚNICO delete físico do admin. Só é chamado por excluirTexto
 * (textos.ts), que exige estado "arquivado" e item não canônico; a UI só
 * oferece a ação em "Arquivados", dentro de um diálogo que nomeia o texto.
 */
export async function excluirDefinitivo(
  slug: string,
  caminho: string | null,
  resolverLocal: (caminho: string) => string | null
): Promise<Resultado> {
  if (caminho) {
    if (process.env.NODE_ENV === "production") {
      if (!isGitHubConfigured()) {
        return { ok: false, erro: "O site ainda não está ligado ao repositório. Peça para configurar a gravação e tente de novo." }
      }
      const r = await deleteContentFile({ relPath: caminho, message: `Admin: excluir ${caminho}` })
      if (!r.ok) return { ok: false, erro: "Não deu para excluir agora. Tente de novo em instantes." }
    } else {
      const alvo = resolverLocal(caminho)
      if (!alvo) return { ok: false, erro: "Este texto não pode ser excluído daqui." }
      if (fs.existsSync(alvo)) fs.unlinkSync(alvo)
    }
  }
  if (supabaseConfigurado()) {
    const { error } = await createAdminDb().from("documents_catalog").delete().eq("slug", slug)
    if (error) return { ok: false, erro: "O arquivo saiu, mas o catálogo não respondeu. Tente excluir de novo em instantes." }
  }
  return { ok: true, valor: undefined }
}
