import type { EstadoEditorial, TipoObra } from "@/lib/contracts"
import type { TextoAdmin } from "@/app/admin/_lib/textos"
import { CORES_PERSONAGEM } from "@/lib/characters"
import { dataCurta } from "./estado"

/*
 * Plano de lançamento (R6, FLX-01, FLX-02): a autora lança 1º a Bíblia do
 * Mundo, 2º os contos, 3º o livro, capítulo a capítulo. O painel do admin
 * mostra os textos nessa ordem, com o estado de cada um (no ar, agendado,
 * rascunho). Nenhuma data é inventada: só o horário de um agendamento,
 * que o admin já sabe. Puro (sem servidor): serve à lista e ao painel.
 */

export interface EtapaPlano {
  id: "biblia" | "contos" | "livro"
  ordinal: 1 | 2 | 3
  titulo: string
  /** O que esta etapa é, em uma frase (HIE-02: rótulo que descreve o grupo). */
  explica: string
  /** Como chamar um item ("parte", "conto", "capítulo"), no singular e plural. */
  item: [string, string]
  tipos: TipoObra[]
}

export const ETAPAS: EtapaPlano[] = [
  { id: "biblia", ordinal: 1, titulo: "Bíblia do Mundo", explica: "A porta de entrada: como o universo funciona.", item: ["parte", "partes"], tipos: ["biblia"] },
  { id: "contos", ordinal: 2, titulo: "Contos", explica: "Um conto por personagem, depois da Bíblia.", item: ["conto", "contos"], tipos: ["conto"] },
  { id: "livro", ordinal: 3, titulo: "Livro", explica: "A história de Temiku, liberada capítulo a capítulo.", item: ["capítulo", "capítulos"], tipos: ["capitulo", "epilogo"] },
]

export interface GrupoPlano {
  etapa: EtapaPlano
  itens: TextoAdmin[]
}

const ordemDe = (t: TextoAdmin) => t.ordem ?? 1000

/** Textos não arquivados, por etapa, na ordem canônica de cada seção. */
export function agruparNoPlano(textos: TextoAdmin[]): GrupoPlano[] {
  return ETAPAS.map((etapa) => ({
    etapa,
    itens: textos
      .filter((t) => t.estado !== "arquivado" && etapa.tipos.includes(t.tipo))
      .map((t, i) => ({ t, i }))
      .sort((a, b) => ordemDe(a.t) - ordemDe(b.t) || a.i - b.i)
      .map(({ t }) => t),
  }))
}

const PLURAL: Record<Exclude<EstadoEditorial, "arquivado">, [string, string]> = {
  no_ar: ["no ar", "no ar"],
  agendado: ["agendado", "agendados"],
  rascunho: ["rascunho", "rascunhos"],
}

/** "9 partes · 7 no ar · 2 rascunhos" (o que importa para a etapa, sem siglas). */
export function resumoDaEtapa(grupo: GrupoPlano): string {
  const { itens, etapa } = grupo
  if (itens.length === 0) return `Nenhum ${etapa.item[0]} ainda`
  const total = `${itens.length} ${itens.length === 1 ? etapa.item[0] : etapa.item[1]}`
  const partes = (["no_ar", "agendado", "rascunho"] as const)
    .map((e) => [e, itens.filter((t) => t.estado === e).length] as const)
    .filter(([, n]) => n > 0)
    .map(([e, n]) => `${n} ${PLURAL[e][n === 1 ? 0 : 1]}`)
  if (partes.length === 1 && itens.every((t) => t.estado === "no_ar")) return `${total} · todos no ar`
  return [total, ...partes].join(" · ")
}

/** Rótulo curto de posição: "Parte 03", "Capítulo 01", "Amara". */
export function posicaoDe(t: TextoAdmin): string | null {
  if (t.tipo === "capitulo") return `Capítulo ${t.href.split("/").pop()}`
  if (t.tipo === "epilogo") return "Epílogo"
  if (t.tipo === "biblia") {
    const n = t.slug.match(/parte-(\d+)/)?.[1]
    return n ? `Parte ${n}` : null
  }
  if (t.tipo === "conto" && t.personagem) return CORES_PERSONAGEM[t.personagem].rotulo
  return null
}

/** Estado em português, com o horário quando agendado. */
export function estadoDe(t: Pick<TextoAdmin, "estado" | "publicarEm">): string {
  if (t.estado === "agendado") return t.publicarEm ? `Agendado · ${dataCurta(t.publicarEm)}` : "Agendado"
  return { rascunho: "Rascunho", no_ar: "No ar", arquivado: "Arquivado" }[t.estado]
}

/** O próximo texto do plano que ainda não está no ar nem agendado. */
export function proximoRascunho(textos: TextoAdmin[]): { texto: TextoAdmin; etapa: EtapaPlano } | null {
  for (const { etapa, itens } of agruparNoPlano(textos)) {
    const t = itens.find((x) => x.estado === "rascunho")
    if (t) return { texto: t, etapa }
  }
  return null
}
