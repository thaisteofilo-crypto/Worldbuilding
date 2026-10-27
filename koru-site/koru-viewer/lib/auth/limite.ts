import "server-only"

import { createHash } from "node:crypto"
import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import { getUserId } from "@/lib/supabase/server"

/*
 * Limite de chamadas por leitora ou visitante (SEG-02: chat público,
 * 20 chamadas em 10 minutos; a 21ª recebe 429). Janela fixa no banco
 * (public.consumir_limite); sem banco, janela em memória do processo.
 * O visitante é identificado por hash de rede + navegador, nunca guardado
 * em claro.
 */

const memoria = new Map<string, { inicio: number; n: number }>()

function emMemoria(chave: string, max: number, janelaS: number): boolean {
  const agora = Date.now()
  const atual = memoria.get(chave)
  if (!atual || agora - atual.inicio > janelaS * 1000) {
    memoria.set(chave, { inicio: agora, n: 1 })
    return true
  }
  atual.n++
  return atual.n <= max
}

/** Chave estável da leitora (conta) ou do visitante (hash de rede + navegador). */
export async function chaveDeQuemChama(req: Request, escopo: string): Promise<string> {
  const userId = await getUserId()
  if (userId) return `${escopo}:u:${userId}`
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim()
  const ua = req.headers.get("user-agent") ?? ""
  return `${escopo}:v:${createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 32)}`
}

/** true se a chamada cabe no limite (e a conta). */
export async function dentroDoLimite(chave: string, max: number, janelaS: number): Promise<boolean> {
  if (isOffline() || !supabaseConfigurado()) return emMemoria(chave, max, janelaS)
  try {
    const { data, error } = await createAdminDb().rpc("consumir_limite", {
      p_chave: chave,
      p_max: max,
      p_janela_segundos: janelaS,
    })
    if (error || typeof data !== "boolean") return emMemoria(chave, max, janelaS)
    return data
  } catch {
    return emMemoria(chave, max, janelaS)
  }
}
