import "server-only"

import { getCatalogo } from "./data/catalog"
import { readLocalState } from "./local-state"
import { isOffline } from "./offline"
import { publishKey, serializePublishConfig, type PublishConfig } from "./document-publish"
import { statusKey } from "./document-status"
import { createAdminDb, supabaseConfigurado } from "./supabase/admin"

/*
 * Textos da home (SUP-04). No banco, site_content guarda SÓ estas chaves:
 *
 *   hero.tagline                              frase do topo da home
 *   hero.cta_primary_text / _href             botão principal (legado P1)
 *   hero.cta_secondary_text / _href           botão secundário (legado P1)
 *   section.<livro|contos|biblia|personagens>.label        rótulo da seção
 *   section.<livro|contos|biblia|personagens>.titulo       título da seção
 *   section.<livro|contos|biblia|personagens>.description  texto da seção
 *   footer.copyright                          linha de direitos
 *   home.*                                    novos textos da home (P1)
 *
 * Estado editorial, títulos de obra e etapa vivem em documents_catalog.
 * Para o leitor e o admin antigos (até a P8), getSiteContent() ainda devolve
 * as chaves legadas `publish.<caminho>`, `status.<caminho>`,
 * `biblia.<slug>.title`, `livro.<NN>.title` e `section.<x>.title`, DERIVADAS
 * do catálogo e da home. Nenhuma delas é gravada no banco.
 */

const DEFAULTS: Record<string, string> = {
  "hero.tagline": "Um mundo cuja física é baseada em memória.",
  "hero.cta_primary_text": "Bíblia do Mundo",
  "hero.cta_primary_href": "/biblia/parte-00",
  "hero.cta_secondary_text": "O Livro",
  "hero.cta_secondary_href": "/livro/01",
  "section.personagens.label": "Personagens",
  "section.personagens.titulo": "Os seres do Akwu",
  "section.personagens.description": "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias.",
  "section.biblia.label": "Bíblia do Mundo",
  "section.biblia.titulo": "O arquivo vivo",
  "section.biblia.description": "A bíblia é a fundação. Aqui o mundo se explica por dentro: a física da memória, os ciclos de luz, as criaturas que habitam o Akwu. Comece por aqui se quiser saber em que terreno está pisando.",
  "section.livro.label": "Livro",
  "section.livro.titulo": "O Peso da Luz",
  "section.livro.description": "A história de Temiku, em capítulos. O fio longo do mundo, do início ao fim, sem atalho. Leia depois dos contos, ou antes, se preferir o caminho largo primeiro.",
  "section.contos.label": "Contos",
  "section.contos.titulo": "Vozes do Akwu",
  "section.contos.description": "Cada conto é um corte rente: uma cena, uma decisão, uma perda. Pequenos textos literários que mostram o mundo por dentro de quem o vive. Comece por Amara e siga na ordem, ou escolha o nome que te chamar.",
  "footer.copyright": "Todos os direitos reservados a Thaís Teófilo",
}

/** Prefixos aceitos no banco (espelha o check de site_content). */
export const CHAVES_HOME = /^(hero|section|footer|home)\.[a-z0-9_.-]+$/

function comoPublishConfig(estado: string, publicarEm: string | null): PublishConfig {
  if (estado === "no_ar") return { state: "published", at: null }
  if (estado === "agendado") return { state: "scheduled", at: publicarEm }
  return { state: "draft", at: null }
}

/** Chaves legadas derivadas do catálogo (só leitura, nunca gravadas). */
async function legadoDoCatalogo(): Promise<Record<string, string>> {
  const saida: Record<string, string> = {}
  const obras = await getCatalogo()
  for (const o of obras) {
    const [secao, parte] = o.slug.split("/")
    const cfg = serializePublishConfig(comoPublishConfig(o.estado, o.publicarEm))
    // Caminho real do arquivo e o apelido usado pelo leitor antigo.
    if (o.caminho) saida[publishKey(o.caminho)] = cfg
    if (secao === "biblia") saida[publishKey(`biblia/${parte}.md`)] = cfg
    if (secao === "biblia") saida[`biblia.${parte}.title`] = o.titulo
    if (secao === "livro") saida[`livro.${parte}.title`] = o.titulo
  }
  return saida
}

async function lerHomeDoBanco(): Promise<Record<string, string>> {
  const saida: Record<string, string> = {}
  const { data, error } = await createAdminDb().from("site_content").select("key, value")
  if (error || !data) return saida
  for (const row of data) if (row.key && row.value !== null) saida[row.key] = row.value
  return saida
}

export async function getSiteContent(): Promise<Record<string, string>> {
  // Camadas (mais fraca → mais forte): DEFAULTS → banco → arquivo local (dev).
  const result: Record<string, string> = { ...DEFAULTS }

  if (!isOffline() && supabaseConfigurado()) {
    try {
      Object.assign(result, await lerHomeDoBanco())
    } catch {
      // sem banco: os padrões bastam
    }
  }

  // Arquivo local (só em dev): só textos da home.
  for (const [key, value] of Object.entries(readLocalState())) {
    if (CHAVES_HOME.test(key)) result[key] = value
  }

  // Apelidos legados de título de seção (.title → .titulo).
  for (const key of Object.keys(result)) {
    const m = key.match(/^(section\.[a-z]+)\.titulo$/)
    if (m) result[`${m[1]}.title`] = result[key]
  }

  // Estado editorial e títulos, derivados do catálogo. Em KORU_OFFLINE=1 o
  // catálogo estático tem tudo "no_ar": todo texto de content/ aparece.
  try {
    const legado = await legadoDoCatalogo()
    Object.assign(result, legado)
  } catch {
    // sem catálogo: sem chave publish.* = "published" (comportamento antigo)
  }

  return result
}

export function get(content: Record<string, string>, key: string): string {
  return content[key] ?? DEFAULTS[key] ?? ""
}

/** Etapa de escrita (antigo status.*) derivada do catálogo, para o admin antigo. */
export async function getEtapas(): Promise<Record<string, string>> {
  if (isOffline() || !supabaseConfigurado()) return {}
  const saida: Record<string, string> = {}
  try {
    const { data } = await createAdminDb().from("documents_catalog").select("caminho, etapa")
    for (const l of data ?? []) if (l.etapa) saida[statusKey(l.caminho)] = l.etapa
  } catch {}
  return saida
}
