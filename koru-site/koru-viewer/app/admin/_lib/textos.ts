import "server-only"

import fs from "fs"
import path from "path"
import matter from "gray-matter"

import type { CharacterSlug } from "@/lib/characters"
import type { EstadoEditorial, Obra, TipoObra } from "@/lib/contracts"
import { readMarkdownFresh } from "@/lib/content"
import { definirEstado, getCatalogo, getObra } from "@/lib/data/catalog"
import { isGitHubConfigured, writeContentFile } from "@/lib/github-writer"
import { excluirDefinitivo } from "./excluir-definitivo"
import { CORES_OBRA } from "@/lib/characters"
import { isOffline } from "@/lib/offline"
import { revalidatePublicSite } from "@/lib/revalidate"
import { memoria } from "./memoria"

/*
 * Textos do admin (porta "Escrever"). Lê o catálogo e o estado editorial
 * pelos contratos da P6 (lib/data/catalog) e o corpo pelo markdown de
 * content/. Em KORU_OFFLINE=1 as mudanças ficam na memória do processo.
 */

export interface TextoAdmin {
  slug: string
  titulo: string
  tipo: TipoObra
  personagem: CharacterSlug | null
  estado: EstadoEditorial
  publicarEm: string | null
  href: string
  caminho: string | null
  cores: readonly [string, string]
  /** Faz parte do catálogo canônico (livro, contos, bíblia em content/). */
  canonico: boolean
  /** Posição na ordem canônica da seção (plano de lançamento); criados no admin vão para o fim. */
  ordem?: number
}

export type Resultado<T = undefined> = { ok: true; valor: T } | { ok: false; erro: string }

const ORDEM_ESTADO: Record<EstadoEditorial, number> = { rascunho: 0, agendado: 1, no_ar: 2, arquivado: 3 }

function aplicarMemoria(t: TextoAdmin): TextoAdmin {
  if (!isOffline()) return t
  const m = memoria()
  const salvo = m.estados.get(t.slug)
  const corpo = m.corpos.get(t.slug)
  let estado = salvo?.estado ?? t.estado
  // Agendado cujo horário chegou entra no ar (o pg_cron faz isso em produção).
  if (estado === "agendado" && salvo?.publicarEm && Date.parse(salvo.publicarEm) <= Date.now()) estado = "no_ar"
  return {
    ...t,
    estado,
    publicarEm: estado === "agendado" ? (salvo?.publicarEm ?? null) : null,
    titulo: corpo?.titulo ?? t.titulo,
  }
}

function deObra(o: Obra & { estado: EstadoEditorial; publicarEm: string | null }): TextoAdmin {
  return {
    slug: o.slug,
    titulo: o.titulo,
    tipo: o.tipo,
    personagem: o.personagem,
    estado: o.estado,
    publicarEm: o.publicarEm,
    href: o.href,
    caminho: o.caminho,
    cores: o.cores,
    canonico: true,
    ordem: o.ordem,
  }
}

function deCriado(slug: string): TextoAdmin | null {
  if (!isOffline()) return null
  const c = memoria().criados.get(slug)
  if (!c) return null
  const [secao, nome] = c.slug.split("/")
  return {
    slug: c.slug,
    titulo: c.titulo,
    tipo: c.tipo,
    personagem: null,
    estado: "rascunho",
    publicarEm: null,
    href: `/${secao}/${nome}`,
    caminho: caminhoNovo(c.tipo, nome),
    cores: c.tipo === "biblia" ? CORES_OBRA.biblia : c.tipo === "conto" ? CORES_OBRA.mundo : CORES_OBRA.livro,
    canonico: false,
    ordem: 1000,
  }
}

/** Todos os textos, rascunhos primeiro, depois agendados, no ar e arquivados. */
export async function listarTextos(): Promise<TextoAdmin[]> {
  const catalogo = (await getCatalogo()).map(deObra)
  const criados = isOffline()
    ? [...memoria().criados.keys()].map(deCriado).filter((t): t is TextoAdmin => t !== null)
    : []
  const excluidos = isOffline() ? memoria().excluidos : new Set<string>()
  return [...criados, ...catalogo]
    .filter((t) => !excluidos.has(t.slug))
    .map(aplicarMemoria)
    .map((t, i) => ({ t, i }))
    .sort((a, b) => ORDEM_ESTADO[a.t.estado] - ORDEM_ESTADO[b.t.estado] || a.i - b.i)
    .map(({ t }) => t)
}

export async function lerTexto(slug: string): Promise<(TextoAdmin & { corpo: string }) | null> {
  if (isOffline() && memoria().excluidos.has(slug)) return null
  const criado = deCriado(slug)
  const obra = criado ?? (await getObra(slug).then((o) => (o && o.tipo !== "mundo" ? deObra(o) : null)))
  if (!obra) return null
  const texto = aplicarMemoria(obra)
  const naMemoria = isOffline() ? memoria().corpos.get(slug) : undefined
  if (naMemoria) return { ...texto, corpo: naMemoria.corpo }
  if (!obra.caminho || criado) return { ...texto, corpo: "" }
  const doc = await readMarkdownFresh(obra.caminho)
  return { ...texto, corpo: doc.content.replace(/^﻿/, "").replace(/^\s+/, "") }
}

/* ─── Escrita ─────────────────────────────────────────────────────── */

const RAIZ = path.join(/*turbopackIgnore: true*/ process.cwd(), "content")
const PREFIXOS = ["livro/", "contos/", "biblia/"]

function resolverLocal(caminho: string): string | null {
  const normal = path.normalize(caminho).replace(/\\/g, "/")
  if (path.isAbsolute(normal) || normal.startsWith("..")) return null
  if (!PREFIXOS.some((p) => normal.startsWith(p))) return null
  const alvo = path.resolve(RAIZ, normal)
  if (!alvo.startsWith(RAIZ + path.sep)) return null
  if (fs.existsSync(alvo)) return alvo
  // biblia/parte-01.md → biblia/parte-01-fisica-cosmologia.md
  const pasta = path.dirname(alvo)
  const base = path.basename(alvo, ".md")
  const achado = fs.existsSync(pasta) ? fs.readdirSync(pasta).find((f) => f.startsWith(base) && f.endsWith(".md")) : null
  return achado ? path.join(pasta, achado) : alvo
}

async function gravarArquivo(caminho: string, conteudo: string): Promise<Resultado> {
  if (process.env.NODE_ENV === "production") {
    if (!isGitHubConfigured()) {
      return { ok: false, erro: "O site ainda não está ligado ao repositório. Peça para configurar a gravação e tente de novo." }
    }
    const r = await writeContentFile({ relPath: caminho, content: conteudo, message: `Admin: ${caminho}` })
    return r.ok ? { ok: true, valor: undefined } : { ok: false, erro: "Não deu para salvar agora. Tente de novo em instantes." }
  }
  const alvo = resolverLocal(caminho)
  if (!alvo) return { ok: false, erro: "Este texto não pode ser salvo daqui." }
  fs.mkdirSync(path.dirname(alvo), { recursive: true })
  fs.writeFileSync(alvo, conteudo, "utf-8")
  return { ok: true, valor: undefined }
}

/** Salva o corpo (autosave). O título fica no frontmatter. */
export async function salvarTexto(slug: string, titulo: string, corpo: string): Promise<Resultado> {
  if (isOffline()) {
    memoria().corpos.set(slug, { titulo, corpo })
    return { ok: true, valor: undefined }
  }
  const texto = await lerTexto(slug)
  if (!texto?.caminho) return { ok: false, erro: "Este texto não foi encontrado. Volte para a lista e abra de novo." }
  const atual = await readMarkdownFresh(texto.caminho)
  const arquivo = matter.stringify(corpo, { ...atual.frontmatter, title: titulo })
  const r = await gravarArquivo(texto.caminho, arquivo)
  if (r.ok) revalidatePublicSite()
  return r
}

/** Muda o estado editorial (contrato P6, que dispara revalidateTag). */
export async function mudarEstado(
  slug: string,
  estado: EstadoEditorial,
  publicarEm: string | null = null
): Promise<Resultado<{ anterior: EstadoEditorial }>> {
  const texto = await lerTexto(slug)
  if (!texto) return { ok: false, erro: "Este texto não foi encontrado. Volte para a lista e abra de novo." }
  const anterior = texto.estado
  if (isOffline()) {
    memoria().estados.set(slug, { estado, publicarEm, em: new Date().toISOString() })
    return { ok: true, valor: { anterior } }
  }
  const r = await definirEstado(slug, estado, publicarEm)
  if (!r.ok) return { ok: false, erro: "Não deu para mudar agora. Confira a conexão e tente de novo." }
  revalidatePublicSite()
  return { ok: true, valor: { anterior: r.anterior ?? anterior } }
}

function slugificar(titulo: string) {
  return (
    titulo
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "sem-titulo"
  )
}

function caminhoNovo(tipo: TipoObra, nome: string) {
  if (tipo === "conto") return `contos/conto-${nome}.md`
  if (tipo === "biblia") return `biblia/${nome}.md`
  return `livro/capitulo-${nome}.md`
}

export type TipoNovo = "conto" | "capitulo" | "biblia"

/** Cria um texto novo, sempre como rascunho (HEU-03). Devolve o slug. */
export async function criarTexto(tipo: TipoNovo, titulo: string): Promise<Resultado<string>> {
  const limpo = titulo.trim()
  if (!limpo) return { ok: false, erro: "Escreva um título para começar." }
  const secao = tipo === "conto" ? "contos" : tipo === "biblia" ? "biblia" : "livro"
  let nome = slugificar(limpo)
  const existentes = new Set((await listarTextos()).map((t) => t.slug))
  for (let n = 2; existentes.has(`${secao}/${nome}`); n++) nome = `${slugificar(limpo)}-${n}`
  const slug = `${secao}/${nome}`

  if (isOffline()) {
    memoria().criados.set(slug, { slug, tipo, titulo: limpo, criadoEm: new Date().toISOString() })
    memoria().corpos.set(slug, { titulo: limpo, corpo: "" })
    return { ok: true, valor: slug }
  }
  const arquivo = matter.stringify("", { title: limpo, status: "draft" })
  const r = await gravarArquivo(caminhoNovo(tipo, nome), arquivo)
  if (!r.ok) return r
  await definirEstado(slug, "rascunho")
  return { ok: true, valor: slug }
}

/** Exclusão definitiva: só para textos arquivados criados no admin. */
export async function excluirTexto(slug: string): Promise<Resultado> {
  const texto = await lerTexto(slug)
  if (!texto) return { ok: false, erro: "Este texto já não existe." }
  if (texto.estado !== "arquivado") return { ok: false, erro: "Arquive o texto antes de excluir." }
  if (texto.canonico) {
    return { ok: false, erro: "Textos do livro, dos contos e da bíblia ficam guardados. Volte-o para rascunho se quiser mexer." }
  }
  if (isOffline()) {
    memoria().excluidos.add(slug)
    return { ok: true, valor: undefined }
  }
  // Caminho real (só para arquivados, já checado acima): arquivo + linha do catálogo.
  const r = await excluirDefinitivo(slug, texto.caminho, resolverLocal)
  if (r.ok) revalidatePublicSite()
  return r
}
