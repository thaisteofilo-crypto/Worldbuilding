import "server-only"

import { unstable_cache } from "next/cache"

import { readLocalState } from "./local-state"
import { isOffline } from "./offline"
import { createAdminDb, supabaseConfigurado } from "./supabase/admin"

/*
 * Configurações do site editadas em Arquivo → Configurações (ADM-06).
 * Guardadas em site_content com o prefixo home.* (o check da tabela aceita),
 * lidas com cache por etiqueta: o admin invalida TAG_CONFIG ao salvar, então
 * o leitor vê a troca na próxima visita sem pagar uma consulta por página.
 */

export const CHAVE_TITULO = "home.titulo_site"
export const CHAVE_PERGUNTAS = "home.perguntas_ao_mundo"
export const TAG_CONFIG = "config-site"

export const TITULO_PADRAO = "Korú"

export interface ConfigSite {
  titulo: string
  perguntasLigadas: boolean
}

const CHAVES = [CHAVE_TITULO, CHAVE_PERGUNTAS]

const doBanco = unstable_cache(
  async (): Promise<Record<string, string>> => {
    if (isOffline() || !supabaseConfigurado()) return {}
    try {
      const { data } = await createAdminDb().from("site_content").select("key, value").in("key", CHAVES)
      const saida: Record<string, string> = {}
      for (const r of data ?? []) if (r.key && r.value !== null) saida[r.key] = r.value
      return saida
    } catch {
      return {}
    }
  },
  ["config-site"],
  { tags: [TAG_CONFIG], revalidate: 300 }
)

export async function lerConfigSite(): Promise<ConfigSite> {
  const valores = { ...(await doBanco()) }
  // Em dev o arquivo local vale mais (é onde o admin offline grava).
  const local = readLocalState()
  for (const c of CHAVES) if (typeof local[c] === "string") valores[c] = local[c]
  return {
    titulo: valores[CHAVE_TITULO]?.trim() || TITULO_PADRAO,
    perguntasLigadas: valores[CHAVE_PERGUNTAS] !== "desligadas",
  }
}
