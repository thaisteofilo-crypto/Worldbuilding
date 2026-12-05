import "server-only"
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

/* Leitura dos arquivos de criacao/. Tudo no servidor, sem banco. */

export const CRIACAO_DIR = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.KORU_CRIACAO_DIR ?? "../criacao")

export const PASTA_NOMES: Record<string, string> = {
  "00": "Diário de criação",
  "01": "Pesquisa e referências",
  "02": "Manifesto e fundamentos",
  "03": "Cosmologia e física",
  "04": "Geografia e cartografia",
  "05": "Clima e atmosfera",
  "06": "Ecossistemas e biomas",
  "07": "Herbário e bestiário",
  "08": "Povos e criaturas",
  "09": "Antropologia e cultura",
  "10": "Linguística e nomenclaturas",
  "11": "História e mitologia",
  "12": "Tecnologia e sociedade",
  "13": "Bíblia visual",
  "14": "Arquitetura e ambientes",
  "15": "Personagens",
  "16": "Artefatos e figurinos",
  "17": "Histórias e roteiros",
  "18": "Storyboards e sequências",
  "19": "Livros, HQs e outras obras",
  "20": "Cânone e decisões",
}

export const STATUS_LABEL: Record<string, string> = {
  "fonte-existente": "Fonte existente",
  exploracao: "Exploração",
  "em-desenvolvimento": "Em desenvolvimento",
  "canone-aprovado": "Cânone aprovado",
  arquivada: "Arquivada",
}
export const STATUS_ORDER = Object.keys(STATUS_LABEL)

export interface Pasta {
  slug: string
  numero: string
  nome: string
  arquivos: number
  fichas: number
}

export interface Arquivo {
  pasta: string
  pastaNome: string
  /** Caminho dentro da pasta, sem .md, em segmentos. */
  segmentos: string[]
  nome: string
  titulo: string
  mtime: string
  href: string
}

export interface Ficha extends Arquivo {
  id: string
  status: string
  publicar: boolean
  dependeDe: string[]
  afeta: string[]
  fontes: string[]
  atualizado: string
}

export interface Decisao {
  id: string
  tema: string
  v0: string
  ebook: string
  pastas: string
  grupo: string
  pendente: boolean
}

export interface AcervoGrupo {
  slug: string
  titulo: string
  entradas: number
  mtime: string
}

function exists(p: string) {
  try {
    return fs.existsSync(p)
  } catch {
    return false
  }
}

function walkMd(dir: string, base = dir): string[] {
  const out: string[] = []
  let entries: fs.Dirent[] = []
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const e of entries) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...walkMd(full, base))
    else if (e.name.toLowerCase().endsWith(".md")) out.push(path.relative(base, full).split(path.sep).join("/"))
  }
  return out
}

function firstH1(content: string): string | undefined {
  const m = content.match(/^#\s+(.+)$/m)
  return m?.[1].trim()
}

function humanize(s: string) {
  const t = s.replace(/[-_]+/g, " ").trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String)
  if (v == null || v === "") return []
  return [String(v)]
}

function asDate(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  return v == null ? "" : String(v)
}

export function hrefArquivo(slug: string, segmentos: string[]) {
  return `/pasta/${slug}/${segmentos.map(encodeURIComponent).join("/")}`
}

export function listPastas(): Pasta[] {
  if (!exists(CRIACAO_DIR)) return []
  return fs
    .readdirSync(CRIACAO_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^\d{2}-/.test(e.name))
    .map((e) => {
      const numero = e.name.slice(0, 2)
      const files = walkMd(path.join(CRIACAO_DIR, e.name))
      return {
        slug: e.name,
        numero,
        nome: PASTA_NOMES[numero] ?? humanize(e.name.slice(3)),
        arquivos: files.length,
        fichas: files.filter((f) => f.startsWith("fichas/")).length,
      }
    })
    .sort((a, b) => a.slug.localeCompare(b.slug))
}

export function getPasta(slug: string): Pasta | undefined {
  return listPastas().find((p) => p.slug === slug)
}

/** Arquivos .md da pasta (fichas ficam de fora; veja listFichas). */
export function listArquivos(slug: string, { incluirFichas = false } = {}): Arquivo[] {
  const pasta = getPasta(slug)
  if (!pasta) return []
  const dir = path.join(CRIACAO_DIR, slug)
  return walkMd(dir)
    .filter((rel) => incluirFichas || !rel.startsWith("fichas/"))
    .map((rel) => {
      const full = path.join(dir, rel)
      const raw = fs.readFileSync(full, "utf8")
      const segmentos = rel.replace(/\.md$/i, "").split("/")
      return {
        pasta: slug,
        pastaNome: `${pasta.numero} ${pasta.nome}`,
        segmentos,
        nome: rel,
        titulo: firstH1(matter(raw).content) ?? humanize(segmentos[segmentos.length - 1]),
        mtime: fs.statSync(full).mtime.toISOString(),
        href: hrefArquivo(slug, segmentos),
      }
    })
    .sort((a, b) => a.nome.localeCompare(b.nome))
}

export function listFichas(slug?: string): Ficha[] {
  const slugs = slug ? [slug] : listPastas().map((p) => p.slug)
  const out: Ficha[] = []
  for (const s of slugs) {
    for (const a of listArquivos(s, { incluirFichas: true }).filter((x) => x.nome.startsWith("fichas/"))) {
      const { data } = matter(fs.readFileSync(path.join(CRIACAO_DIR, s, `${a.nome}`), "utf8"))
      out.push({
        ...a,
        id: String(data.id ?? a.segmentos[a.segmentos.length - 1]),
        titulo: String(data.titulo ?? a.titulo),
        status: String(data.status ?? "exploracao"),
        publicar: data.publicar === true,
        dependeDe: asList(data["depende-de"]),
        afeta: asList(data.afeta),
        fontes: asList(data.fontes),
        atualizado: asDate(data.atualizado),
      })
    }
  }
  return out
}

export function fichasPorStatus(fichas = listFichas()) {
  return STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_LABEL[status],
    total: fichas.filter((f) => f.status === status).length,
  }))
}

export function listRecentes(limit = 50): Arquivo[] {
  return listPastas()
    .flatMap((p) => listArquivos(p.slug, { incluirFichas: true }))
    .sort((a, b) => b.mtime.localeCompare(a.mtime))
    .slice(0, limit)
}

/** Lê um .md de dentro de criacao/, recusando caminhos fora dela. */
export function readMarkdown(...partes: string[]): { content: string; data: Record<string, unknown>; mtime: string } | null {
  const full = path.resolve(CRIACAO_DIR, ...partes)
  if (!full.startsWith(CRIACAO_DIR + path.sep) || !full.toLowerCase().endsWith(".md") || !exists(full)) return null
  const { content, data } = matter(fs.readFileSync(full, "utf8"))
  return { content, data, mtime: fs.statSync(full).mtime.toISOString() }
}

export function readArquivo(slug: string, segmentos: string[]) {
  const safe = segmentos.map((s) => {
    try {
      return decodeURIComponent(s)
    } catch {
      return s
    }
  })
  const last = safe.length - 1
  const rel = [...safe.slice(0, last), `${safe[last]}.md`]
  const doc = readMarkdown(slug, ...rel)
  return doc ? { ...doc, rel: rel.join("/"), segmentos: safe } : null
}

/* ---------- Acervo ---------- */

const ACERVO = "01-pesquisa-e-referencias/acervo"

function contarEntradas(content: string) {
  let entradas = 0
  let dentro = false
  let linhasTabela = 0
  for (const line of content.split(/\r?\n/)) {
    if (line.trim().startsWith("|")) {
      if (!dentro) {
        dentro = true
        linhasTabela = 0
      }
      linhasTabela++
      if (linhasTabela > 2) entradas++ // cabeçalho e separador não contam
    } else {
      dentro = false
    }
  }
  return entradas
}

export function listAcervo(): AcervoGrupo[] {
  const dir = path.join(CRIACAO_DIR, ACERVO)
  if (!exists(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith(".md") && f !== "_brief.md")
    .sort()
    .map((f) => {
      const full = path.join(dir, f)
      const { content } = matter(fs.readFileSync(full, "utf8"))
      const h1 = firstH1(content)?.replace(/^Acervo:\s*/i, "")
      return {
        slug: f.replace(/\.md$/i, ""),
        titulo: h1 ? h1.charAt(0).toUpperCase() + h1.slice(1) : humanize(f.replace(/\.md$/i, "")),
        entradas: contarEntradas(content),
        mtime: fs.statSync(full).mtime.toISOString(),
      }
    })
}

export function readAcervo(slug: string) {
  if (!/^[\w-]+$/.test(slug) || slug === "_brief") return null
  return readMarkdown(ACERVO, `${slug}.md`)
}

/* ---------- Decisões ---------- */

export function listDecisoes(): Decisao[] {
  const doc = readMarkdown("20-canone-e-decisoes", "divergencias-para-decidir.md")
  if (!doc) return []
  const pend = doc.content.match(/pendentes[^:]*:\s*([^.]*)\./i)
  const pendentes = new Set(pend ? pend[1].match(/D-\d+/g) ?? [] : [])
  const out: Decisao[] = []
  let grupo = ""
  for (const line of doc.content.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+)/)
    if (h) grupo = h[1].replace(/\s*\(.*\)\s*$/, "").trim()
    if (!/^\|\s*D-\d+\s*\|/.test(line)) continue
    const c = line.split("|").slice(1, -1).map((s) => s.trim())
    out.push({
      id: c[0],
      tema: c[1] ?? "",
      v0: c[2] ?? "",
      ebook: c[3] ?? "",
      pastas: c[4] ?? "",
      grupo,
      pendente: pend ? pendentes.has(c[0]) : true,
    })
  }
  return out
}

export function listCanone(): Ficha[] {
  return listFichas().filter((f) => f.status === "canone-aprovado")
}

export function readSistema(doc: string) {
  const nome = doc === "guia-mestre" ? "GUIA-MESTRE.md" : doc === "sistema-de-desenvolvimento" ? "SISTEMA-DE-DESENVOLVIMENTO.md" : null
  return nome ? readMarkdown(nome) : null
}
