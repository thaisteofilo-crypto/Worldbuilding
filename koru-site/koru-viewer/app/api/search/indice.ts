import "server-only"

/*
 * Índice de busca em memória (P4, MUN-06).
 *
 * Fontes, todas locais (sem banco): textos do catálogo canônico (livro,
 * contos, bíblia) lidos de content/, fichas de personagem e termos do
 * glossário. O índice é montado uma vez por processo e renovado a cada
 * poucos minutos; cada consulta só percorre strings já normalizadas, então
 * a resposta fica bem abaixo de 300ms.
 *
 * A visibilidade (rascunho, agendado) não fica no índice: é filtrada a cada
 * consulta com `getPublicados()` (contrato P6), para que publicar ou
 * despublicar valha na hora.
 */

import { readMarkdown } from "@/lib/content"
import { CATALOGO, PERSONAGENS_ITEMS } from "@/lib/navigation"
import { CORES_OBRA, coresDoPersonagem, isCharacterSlug } from "@/lib/characters"
import { FICHAS } from "@/components/lore/fichas"
import { GLOSSARY } from "@/lib/glossary"
import type { GrupoBusca, IdGrupoBusca, ItemBusca, RespostaBusca, SegmentoBusca } from "@/components/busca/tipos"

interface DocIndexado {
  /** Chave do catálogo quando a visibilidade depende de publicação. */
  slugCatalogo: string | null
  grupo: IdGrupoBusca
  href: string
  titulo: string
  tipo: string | null
  cor: string
  /** Peso extra para entradas de referência (termos, personagens). */
  bonus: number
  texto: string
  norm: string
  tituloNorm: string
}

const ROTULOS: Record<IdGrupoBusca, string> = { livro: "Livro", contos: "Contos", mundo: "Mundo" }
const POR_GRUPO = 5
/** Livro e Contos mostram no máximo 3 itens cada (MUN-06, HEU-04). */
const LIMITE_GRUPO: Record<IdGrupoBusca, number> = { livro: 3, contos: 3, mundo: POR_GRUPO }
/** Pontos a partir dos quais o título coincide com a busca (ver pontuar). */
const TITULO_COINCIDE = 400
const VALIDADE_MS = process.env.NODE_ENV === "production" ? 10 * 60_000 : 30_000

/* ─── Normalização ─────────────────────────────────────────────────────
 * Minúsculas e sem acento, caractere a caractere, para que o índice de uma
 * ocorrência no texto normalizado seja o mesmo no texto original (o trecho
 * marcado sai do original). */
function normalizarChar(c: string): string {
  const n = c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  return n.length === 1 ? n : c.toLowerCase().length === 1 ? c.toLowerCase() : c
}

function normalizar(s: string): string {
  let out = ""
  for (let i = 0; i < s.length; i++) out += normalizarChar(s[i])
  return out
}

/** Markdown → texto corrido (sem marcação, tabelas, links ou HTML). */
function paraTexto(md: string): string {
  return md
    .normalize("NFC")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, " ")
    .replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/gm, " ")
    .replace(/\|/g, " · ")
    .replace(/[*_~`]+/g, "")
    .replace(/\s+/g, " ")
    .replace(/(\s*·\s*)+/g, " · ")
    .replace(/^ · | · $/g, "")
    .trim()
}

function doc(d: Omit<DocIndexado, "norm" | "tituloNorm">): DocIndexado {
  return { ...d, norm: normalizar(d.texto), tituloNorm: normalizar(d.titulo) }
}

function lerTexto(caminho: string | null): string {
  if (!caminho) return ""
  const lido = readMarkdown(caminho)
  if (lido.title === "Documento não encontrado" || lido.title === "Acesso negado" || lido.title === "Erro de leitura") {
    return ""
  }
  return paraTexto(lido.content)
}

function montarIndice(): DocIndexado[] {
  const docs: DocIndexado[] = []

  for (const o of CATALOGO.livro) {
    const texto = lerTexto(o.caminho)
    if (!texto) continue
    docs.push(doc({ slugCatalogo: o.slug, grupo: "livro", href: o.href, titulo: o.titulo, tipo: null, cor: o.cores[0], bonus: 0, texto }))
  }

  for (const o of CATALOGO.contos) {
    const texto = lerTexto(o.caminho)
    if (!texto) continue
    const cor = (o.personagem && coresDoPersonagem(o.personagem)?.dot) || o.cores[1]
    docs.push(doc({ slugCatalogo: o.slug, grupo: "contos", href: o.href, titulo: o.titulo, tipo: null, cor, bonus: 0, texto }))
  }

  for (const p of PERSONAGENS_ITEMS) {
    if (!isCharacterSlug(p.slug)) continue
    const c = FICHAS[p.slug]
    const texto = [c.frase, c.especie, c.corpo, c.marcas, c.estado].filter(Boolean).join(" ")
    const cor = coresDoPersonagem(p.slug)?.dot ?? CORES_OBRA.mundo[0]
    docs.push(doc({ slugCatalogo: null, grupo: "mundo", href: `/personagens/${p.slug}`, titulo: c.nome, tipo: "Personagem", cor, bonus: 120, texto }))
  }

  // Termos do glossário (os de personagem já têm ficha própria).
  for (const t of GLOSSARY) {
    if (t.category === "personagem") continue
    const termo = doc({
      slugCatalogo: "biblia/glossario-de-koru",
      grupo: "mundo",
      href: "/biblia/glossario-de-koru",
      titulo: t.term,
      tipo: "Termo",
      cor: CORES_OBRA.mundo[0],
      bonus: 150,
      texto: t.definition,
    })
    // Variantes ("Azuris", "campo de Bomi") contam como título na busca.
    if (t.aliases?.length) termo.tituloNorm = normalizar([t.term, ...t.aliases].join(" · "))
    docs.push(termo)
  }

  for (const o of CATALOGO.biblia) {
    const texto = lerTexto(o.caminho)
    if (!texto) continue
    docs.push(doc({ slugCatalogo: o.slug, grupo: "mundo", href: o.href, titulo: o.titulo, tipo: "Bíblia", cor: CORES_OBRA.biblia[1], bonus: 0, texto }))
  }

  return docs
}

let cache: { em: number; docs: DocIndexado[] } | null = null

function indice(): DocIndexado[] {
  const agora = Date.now()
  if (!cache || agora - cache.em > VALIDADE_MS) cache = { em: agora, docs: montarIndice() }
  return cache.docs
}

/* ─── Consulta ─────────────────────────────────────────────────────── */

function contar(hay: string, agulha: string, limite = 50): number {
  let n = 0
  let i = hay.indexOf(agulha)
  while (i !== -1 && n < limite) {
    n++
    i = hay.indexOf(agulha, i + agulha.length)
  }
  return n
}

function pontuar(d: DocIndexado, q: string, termos: string[]): number {
  if (!termos.every((t) => d.tituloNorm.includes(t) || d.norm.includes(t))) return 0
  let p = 1
  if (d.tituloNorm === q) p += 1000
  else if (d.tituloNorm.startsWith(q)) p += 600
  else if (d.tituloNorm.includes(q)) p += 400
  else if (termos.every((t) => d.tituloNorm.includes(t))) p += 200
  if (p > 1) p += d.bonus
  p += Math.min(contar(d.norm, q), 20) * 5
  return p
}

const RAIO_ANTES = 50
const RAIO_DEPOIS = 110

/** Trecho de ~1 linha em volta da primeira ocorrência, com as marcações. */
function trecho(d: DocIndexado, q: string, termos: string[]): SegmentoBusca[] {
  let pos = d.norm.indexOf(q)
  // Termo ou ficha cujo título já responde: mostra a definição desde o início.
  if (d.bonus > 0 && d.tituloNorm.includes(q)) pos = 0
  if (pos === -1) {
    for (const t of termos) {
      pos = d.norm.indexOf(t)
      if (pos !== -1) break
    }
  }
  let inicio = 0
  let fim = Math.min(d.texto.length, RAIO_ANTES + RAIO_DEPOIS)
  if (pos > RAIO_ANTES) {
    inicio = d.texto.lastIndexOf(" ", pos - RAIO_ANTES)
    inicio = inicio === -1 ? pos - RAIO_ANTES : inicio + 1
    fim = Math.min(d.texto.length, pos + RAIO_DEPOIS)
  }
  if (fim < d.texto.length) {
    const corte = d.texto.indexOf(" ", fim)
    fim = corte === -1 ? d.texto.length : corte
  }

  // Intervalos marcados dentro da janela (frase inteira e cada termo).
  const janela = d.norm.slice(inicio, fim)
  const marcas: [number, number][] = []
  for (const agulha of [q, ...termos]) {
    if (agulha.length < 2) continue
    let i = janela.indexOf(agulha)
    while (i !== -1) {
      // Só marca no começo de palavra ("bomi" não acende dentro de "Ubomi").
      if (i === 0 || !/[a-z0-9]/.test(janela[i - 1])) marcas.push([i, i + agulha.length])
      i = janela.indexOf(agulha, i + agulha.length)
    }
  }
  marcas.sort((a, b) => a[0] - b[0])
  const unidas: [number, number][] = []
  for (const m of marcas) {
    const ult = unidas[unidas.length - 1]
    if (ult && m[0] <= ult[1]) ult[1] = Math.max(ult[1], m[1])
    else unidas.push([m[0], m[1]])
  }

  const original = d.texto.slice(inicio, fim)
  const segs: SegmentoBusca[] = []
  if (inicio > 0) segs.push({ texto: "… ", marcado: false })
  let cursor = 0
  for (const [a, b] of unidas) {
    if (a > cursor) segs.push({ texto: original.slice(cursor, a), marcado: false })
    segs.push({ texto: original.slice(a, b), marcado: true })
    cursor = b
  }
  if (cursor < original.length) segs.push({ texto: original.slice(cursor), marcado: false })
  if (fim < d.texto.length) segs.push({ texto: " …", marcado: false })
  return segs
}

/**
 * Busca no índice. `publicados` é o conjunto de slugs do catálogo no ar;
 * entradas de catálogo fora dele não aparecem.
 */
export function buscar(consulta: string, publicados: ReadonlySet<string>): RespostaBusca {
  const q = normalizar(consulta.normalize("NFC")).replace(/\s+/g, " ").trim()
  if (q.length < 2) return { consulta, grupos: [] }
  const termos = q.split(" ").filter((t) => t.length > 0)

  const achados: { d: DocIndexado; p: number }[] = []
  for (const d of indice()) {
    if (d.slugCatalogo && !publicados.has(d.slugCatalogo)) {
      // Termo do glossário com o glossário fora do ar: aponta para o Mundo.
      if (d.tipo !== "Termo") continue
    }
    const p = pontuar(d, q, termos)
    if (p > 0) achados.push({ d, p })
  }

  const grupos = new Map<IdGrupoBusca, { itens: ItemBusca[]; melhor: number }>()
  achados.sort((a, b) => b.p - a.p)
  for (const { d, p } of achados) {
    const g = grupos.get(d.grupo) ?? { itens: [], melhor: p }
    if (g.itens.length >= LIMITE_GRUPO[d.grupo]) continue
    const href = d.tipo === "Termo" && d.slugCatalogo && !publicados.has(d.slugCatalogo) ? "/mundo" : d.href
    g.itens.push({ href, titulo: d.titulo, tipo: d.tipo, cor: d.cor, trecho: trecho(d, q, termos) })
    grupos.set(d.grupo, g)
  }

  // Ordem da especificação (MUN-06): Livro, Contos, Mundo. Exceção: quando
  // o título de um item do Mundo coincide com a busca (termo, personagem,
  // parte da bíblia), Mundo vem primeiro, para a definição não ficar
  // enterrada abaixo das menções no livro e nos contos.
  const mundoPrimeiro = (grupos.get("mundo")?.melhor ?? 0) >= TITULO_COINCIDE
  const ORDEM: IdGrupoBusca[] = mundoPrimeiro ? ["mundo", "livro", "contos"] : ["livro", "contos", "mundo"]
  const lista: GrupoBusca[] = [...grupos.entries()]
    .sort((a, b) => ORDEM.indexOf(a[0]) - ORDEM.indexOf(b[0]))
    .map(([id, g]) => ({ id, rotulo: ROTULOS[id], itens: g.itens }))

  return { consulta, grupos: lista }
}
