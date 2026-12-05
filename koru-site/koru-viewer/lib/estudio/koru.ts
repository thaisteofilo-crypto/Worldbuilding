import "server-only"
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

/*
 * Estúdio (/estudio): leitura dos arquivos de criacao/ na raiz do repositório.
 * Tudo no servidor, sem banco, somente leitura.
 *
 * Onde os .md estão:
 * 1. KORU_CRIACAO_DIR, se definida (caminho relativo ao koru-viewer ou absoluto);
 * 2. ../../criacao (repositório inteiro: dev local e build na Vercel);
 * 3. content/criacao, cópia feita no prebuild (scripts/copiar-criacao.mjs) e
 *    incluída no rastreio de arquivos (next.config.mjs). É o que existe dentro
 *    da função na Vercel, onde a raiz do repositório não está disponível.
 */
function resolverCriacao() {
  const cwd = /*turbopackIgnore: true*/ process.cwd()
  if (process.env.KORU_CRIACAO_DIR) return path.resolve(cwd, process.env.KORU_CRIACAO_DIR)
  const repo = path.join(cwd, "..", "..", "criacao")
  if (fs.existsSync(repo)) return repo
  return path.join(cwd, "content", "criacao")
}

export const CRIACAO_DIR = resolverCriacao()

/*
 * Data de modificação de um .md. Na Vercel a data do disco é a do checkout;
 * o prebuild grava a data real (git) em content/criacao/datas.json e lá ela
 * vale. No dev local, o disco (edições aparecem na hora).
 */
let datas: Record<string, string> | null = null
function dataDe(full: string): string {
  if (datas === null) {
    try {
      datas = JSON.parse(fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "criacao", "datas.json"), "utf8"))
    } catch {
      datas = {}
    }
  }
  const disco = fs.statSync(full).mtime
  const rel = path.relative(CRIACAO_DIR, full).split(path.sep).join("/")
  return process.env.VERCEL && datas![rel] ? datas![rel] : disco.toISOString()
}

/** Prefixo das rotas do estúdio dentro do site. */
export const BASE = "/estudio"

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
  return `${BASE}/pasta/${slug}/${segmentos.map(encodeURIComponent).join("/")}`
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
        mtime: dataDe(full),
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
  return { content, data, mtime: dataDe(full) }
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
    .filter((f) => f.toLowerCase().endsWith(".md") && f !== "_brief.md" && f.toLowerCase() !== "readme.md")
    .sort()
    .map((f) => {
      const full = path.join(dir, f)
      const { content } = matter(fs.readFileSync(full, "utf8"))
      const h1 = firstH1(content)?.replace(/^Acervo:\s*/i, "")
      return {
        slug: f.replace(/\.md$/i, ""),
        titulo: h1 ? h1.charAt(0).toUpperCase() + h1.slice(1) : humanize(f.replace(/\.md$/i, "")),
        entradas: contarEntradas(content),
        mtime: dataDe(full),
      }
    })
}

export function readAcervo(slug: string) {
  if (!/^[\w-]+$/.test(slug) || slug === "_brief") return null
  return readMarkdown(ACERVO, `${slug}.md`)
}

export type AcessoTipo = "gratuito" | "pago" | "fisico" | "restrito" | "nd"

export interface AcervoItem {
  titulo: string
  autor: string
  ano: string
  url: string
  ondeTexto: string
  acesso: string
  acessoTipo: AcessoTipo
  direitos: string
  ensina: string
  pastas: string[]
  secao: string
  nv: boolean
  grupo: string
}

export interface AcervoGrupoCompleto {
  slug: string
  titulo: string
  itens: AcervoItem[]
  porOndeComecar: string
  lacunas: string
}

function splitCelulas(line: string): string[] {
  const t = line.trim().replace(/^\|/, "").replace(/\|$/, "")
  return t.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|").trim())
}

function limpar(s: string) {
  return s
    .replace(/\[NV[^\]]*\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\(\s*\)/g, "")
    .trim()
}

function primeiraUrl(cell: string): string {
  const md = cell.match(/\]\((https?:\/\/[^)\s]+)\)/)
  if (md) return md[1]
  const solta = cell.match(/https?:\/\/[^\s)\]>,;]+/)
  if (solta) return solta[0].replace(/[.]+$/, "")
  const dominio = cell.match(/(?:^|[\s(])((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s)\]>,;]*)?)/i)
  return dominio ? `https://${dominio[1].replace(/[.]+$/, "")}` : ""
}

function tipoAcesso(a: string): AcessoTipo {
  const t = a.toLowerCase()
  if (/^gratuito/.test(t)) return "gratuito"
  if (/restrito/.test(t)) return "restrito"
  if (/pago|misto/.test(t)) return "pago"
  if (/^f[ií]sico/.test(t)) return "fisico"
  return "nd"
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim()

/** Lê as tabelas de acervo (cabeçalho "Título | ...") de um texto markdown. */
export function parseAcervoItens(content: string, grupoPadrao = ""): AcervoItem[] {
  const out: AcervoItem[] = []
  let secao = ""
  let cols: string[] | null = null
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim()
    const h = line.match(/^##\s+(.+)/)
    if (h) {
      secao = h[1].replace(/^\d+\.\s*/, "").trim()
      cols = null
      continue
    }
    if (!line.startsWith("|")) {
      cols = null
      continue
    }
    const cel = splitCelulas(line)
    if (norm(cel[0]) === "titulo") {
      cols = cel.map(norm)
      continue
    }
    if (!cols || /^[-: ]+$/.test(cel[0])) continue
    const head = cols
    const get = (...nomes: string[]) => {
      const i = head.findIndex((c) => nomes.some((n) => c.startsWith(n)))
      return i >= 0 ? cel[i] ?? "" : ""
    }
    const onde = get("onde acessar")
    const acesso = limpar(get("acesso"))
    out.push({
      titulo: limpar(get("titulo")),
      autor: limpar(get("producao")),
      ano: limpar(get("ano")),
      url: primeiraUrl(onde),
      ondeTexto: limpar(onde),
      acesso,
      acessoTipo: tipoAcesso(acesso),
      direitos: limpar(get("direitos")),
      ensina: limpar(get("o que ensina")),
      pastas: (get("pastas").match(/\b\d{2}\b/g) ?? []).filter((v, i, a) => a.indexOf(v) === i),
      secao,
      nv: /\[NV/.test(line),
      grupo: get("grupo").match(/([\w-]+)\.md\)/)?.[1] ?? grupoPadrao,
    })
  }
  return out
}

function secaoMd(content: string, titulo: RegExp): string {
  const partes = content.split(/^(?=##\s)/m)
  const p = partes.find((x) => titulo.test(x.split(/\r?\n/)[0]))
  return p ? p.replace(/^##\s+.+\r?\n/, "").trim() : ""
}

export function readAcervoCompleto(slug: string): AcervoGrupoCompleto | null {
  const doc = readAcervo(slug)
  if (!doc) return null
  const h1 = firstH1(doc.content)?.replace(/^Acervo:\s*/i, "") ?? humanize(slug)
  return {
    slug,
    titulo: h1.charAt(0).toUpperCase() + h1.slice(1),
    itens: parseAcervoItens(doc.content, slug),
    porOndeComecar: secaoMd(doc.content, /^##\s+Por onde come/i),
    lacunas: secaoMd(doc.content, /^##\s+Lacunas/i),
  }
}

export function resumoAcervo() {
  return listAcervo().map((g) => {
    const doc = readAcervo(g.slug)
    const itens = doc ? parseAcervoItens(doc.content, g.slug) : []
    return {
      ...g,
      entradas: itens.length,
      gratuitas: itens.filter((i) => i.acessoTipo === "gratuito").length,
      semLink: itens.filter((i) => !i.url).length,
    }
  })
}

/** Itens da seção "Referências do acervo" de uma pasta (referencias.md). */
export function readReferenciasPasta(slug: string): AcervoItem[] {
  const doc = readMarkdown(slug, "referencias.md")
  if (!doc) return []
  const num = slug.slice(0, 2)
  return parseAcervoItens(doc.content).map((i) => ({ ...i, pastas: i.pastas.length ? i.pastas : [num] }))
}

/* ---------- Pesquisas ---------- */

export interface Pesquisa {
  titulo: string
  resumo: string
  mtime: string
  href: string
  tipo: "metodologia" | "relatorio" | "nota" | "narrativa"
  tema: string
  rel: string
}

function resumoMd(content: string): string {
  const bloco: string[] = []
  let cerca = false
  for (const raw of content.split(/\r?\n/)) {
    const l = raw.trim()
    if (l.startsWith("```")) {
      cerca = !cerca
      continue
    }
    if (cerca) continue
    if (!l) {
      if (bloco.length) break
      continue
    }
    if (/^(#|\||>|[-*+]\s|\d+\.\s|<!--|---|===|\*{0,2}legenda)/i.test(l)) {
      if (bloco.length) break
      continue
    }
    bloco.push(l)
  }
  return limpar(bloco.join(" ")).replace(/\*|_{2}/g, "")
}

const PESQUISA_FIXOS = ["17-historias-e-roteiros/pesquisa-narrativa.md", "17-historias-e-roteiros/pontas-soltas.md"]

export function listPesquisas(): Pesquisa[] {
  const base = "01-pesquisa-e-referencias"
  const rels: { rel: string; tipo: Pesquisa["tipo"] }[] = [
    ...walkMd(path.join(CRIACAO_DIR, base, "metodologias")).filter((f) => !f.split("/").pop()!.startsWith("_")).map((f) => ({ rel: `${base}/metodologias/${f}`, tipo: "metodologia" as const })),
    ...walkMd(path.join(CRIACAO_DIR, base, "reports")).map((f) => ({ rel: `${base}/reports/${f}`, tipo: "relatorio" as const })),
    ...walkMd(path.join(CRIACAO_DIR, base, "research_notes")).map((f) => ({ rel: `${base}/research_notes/${f}`, tipo: "nota" as const })),
    ...PESQUISA_FIXOS.map((rel) => ({ rel, tipo: "narrativa" as const })),
  ]
  const out: Pesquisa[] = []
  for (const { rel, tipo } of rels) {
    const full = path.join(CRIACAO_DIR, rel)
    if (!exists(full)) continue
    const { content } = matter(fs.readFileSync(full, "utf8"))
    const segs = rel.replace(/\.md$/i, "").split("/")
    out.push({
      titulo: firstH1(content) ?? humanize(segs[segs.length - 1]),
      resumo: resumoMd(content),
      mtime: dataDe(full),
      href: `${BASE}/pesquisas/${segs.map(encodeURIComponent).join("/")}`,
      tipo,
      tema: tipo === "nota" ? (rel.split("/").length > 4 ? rel.split("/")[3] : "") : "",
      rel,
    })
  }
  return out.sort((a, b) => a.rel.localeCompare(b.rel))
}

/** Só devolve documentos que a lista de pesquisas conhece (nunca sai de criacao/). */
export function readPesquisa(segmentos: string[]) {
  const rel =
    segmentos
      .map((s) => {
        try {
          return decodeURIComponent(s)
        } catch {
          return s
        }
      })
      .join("/") + ".md"
  const p = listPesquisas().find((x) => x.rel === rel)
  if (!p) return null
  const doc = readMarkdown(...rel.split("/"))
  return doc ? { ...doc, pesquisa: p } : null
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
  const nome = doc === "guia-mestre" ? "GUIA-MESTRE.md" : doc === "sistema-de-desenvolvimento" ? "SISTEMA-DE-DESENVOLVIMENTO.md" : doc === "passo-a-passo" ? "PASSO-A-PASSO.md" : null
  return nome ? readMarkdown(nome) : null
}
