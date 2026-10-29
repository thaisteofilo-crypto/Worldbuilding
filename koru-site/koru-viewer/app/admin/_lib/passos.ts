import "server-only"

import type { EstadoSaude } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import { memoria } from "./memoria"
import type { TextoAdmin } from "./textos"

/*
 * "Seu site em 3 passos" (ADM-06), calculado do estado real: banco
 * conectado, primeiro texto no ar, primeiro áudio enviado. Quando os 3
 * estão feitos, a entrada não mostra mais o bloco.
 */

export interface PassoSite {
  id: "banco" | "texto" | "audio"
  rotulo: string
  ajuda: string
  feito: boolean
}

async function algumAudio(): Promise<boolean> {
  if (isOffline()) return [...memoria().audios.values()].some((v) => v.length > 0)
  try {
    const { count } = await createAdminDb().from("audio_tracks").select("id", { count: "exact", head: true })
    return (count ?? 0) > 0
  } catch {
    return false
  }
}

export async function passosDoSite(textos: TextoAdmin[], saude: EstadoSaude): Promise<PassoSite[]> {
  const banco = !isOffline() && supabaseConfigurado() && !saude.problemas.includes("banco_fora")
  return [
    {
      id: "banco",
      rotulo: "Guardar o site na internet",
      ajuda: banco
        ? "Pronto: o que você publica fica guardado e aparece para as leitoras."
        : "Peça a quem cuida do site para fazer essa ligação. Até lá, o que você muda fica só neste computador.",
      feito: banco,
    },
    {
      id: "texto",
      rotulo: "Publicar o primeiro texto",
      ajuda: "Na lista abaixo, toque em Publicar ao lado de um texto. Dá para desfazer.",
      feito: textos.some((t) => t.estado === "no_ar"),
    },
    {
      id: "audio",
      rotulo: "Subir o primeiro áudio",
      ajuda: "Abra um texto e use a parte Áudio, no fim da página: escolha o arquivo e publique.",
      feito: await algumAudio(),
    },
  ]
}
