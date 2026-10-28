import "server-only"

import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { isGitHubConfigured, readContentFile } from "./github-writer"

// Content root: koru-site/koru-viewer/content/ — mantém os MDs dentro do
// pacote do app, simplifica o deploy na Vercel (sem path tracing) e o admin
// continua editando os mesmos arquivos via GitHub API.
// turbopackIgnore: o conteúdo entra no bundle por outputFileTracingIncludes (next.config.mjs).
const REPO_ROOT = path.join(/*turbopackIgnore: true*/ process.cwd(), "content")

const ALLOWED_PREFIXES = [
  "biblia/",
  "livro/",
  "contos/",
  "koru-ecosystem-briefing.md",
  "koru-workflow.md",
]

interface DocContent {
  title: string
  content: string
  frontmatter: Record<string, unknown>
}

function safePath(relativePath: string): string | null {
  const normalized = path.normalize(relativePath).replace(/\\/g, "/")

  if (path.isAbsolute(normalized) || normalized.startsWith("..")) return null

  const allowed = ALLOWED_PREFIXES.some(
    (p) => normalized === p || normalized.startsWith(p)
  )
  if (!allowed) return null

  const resolved = path.resolve(REPO_ROOT, normalized)
  if (!resolved.startsWith(REPO_ROOT + path.sep) && resolved !== REPO_ROOT)
    return null

  return resolved
}

// Handles biblia/parte-XX-titulo.md naming — finds file by prefix
function findByPrefix(dir: string, prefix: string, ext: string): string | null {
  const dirPath = path.join(REPO_ROOT, dir)
  if (!fs.existsSync(dirPath)) return null

  const files = fs.readdirSync(dirPath)
  const match = files.find((f) => f.startsWith(prefix) && f.endsWith(ext))
  return match ? path.join(dirPath, match) : null
}

export function readMarkdown(relativePath: string): DocContent {
  const filePath = safePath(relativePath)

  if (!filePath) {
    return {
      title: "Acesso negado",
      content: "Caminho inválido.",
      frontmatter: {},
    }
  }

  let resolvedPath = filePath

  if (!fs.existsSync(resolvedPath)) {
    const dir = path.dirname(relativePath)
    const base = path.basename(relativePath, ".md")
    const fallback = findByPrefix(dir, base, ".md")

    if (!fallback) {
      return {
        title: "Documento não encontrado",
        content: `O arquivo \`${relativePath}\` ainda não existe.`,
        frontmatter: {},
      }
    }
    resolvedPath = fallback
  }

  let raw: string
  try {
    raw = fs.readFileSync(resolvedPath, "utf-8")
  } catch {
    return {
      title: "Erro de leitura",
      content: `Não foi possível ler o arquivo \`${relativePath}\`.`,
      frontmatter: {},
    }
  }
  const { data, content } = matter(raw)

  const title =
    typeof data.title === "string"
      ? data.title
      : extractTitleFromContent(content) ?? relativePath

  return { title, content, frontmatter: data }
}

function extractTitleFromContent(content: string): string | null {
  const match = content.match(/^#\s+(.+)$/m)
  return match ? match[1].trim() : null
}

// Reads markdown from GitHub when configured (production), otherwise from
// filesystem. Lets viewer pages show edits made via the admin editor without
// waiting for the Vercel redeploy to complete (~30-90s).
export async function readMarkdownFresh(relativePath: string): Promise<DocContent> {
  if (process.env.NODE_ENV === "production" && isGitHubConfigured()) {
    try {
      const gh = await readContentFile(relativePath)
      if (gh) {
        const { data, content } = matter(gh.content)
        const title =
          typeof data.title === "string"
            ? data.title
            : extractTitleFromContent(content) ?? relativePath
        return { title, content, frontmatter: data }
      }
    } catch (err) {
      console.error("[content] readMarkdownFresh github error:", err)
      // fall through to filesystem
    }
  }
  return readMarkdown(relativePath)
}

export function livroChapters(): { capitulo: string }[] {
  const livroDir = path.join(REPO_ROOT, "livro")
  if (!fs.existsSync(livroDir)) return []
  const files = fs.readdirSync(livroDir)
  const chapters = files
    .filter((f) => /^capitulo-\d+/.test(f) && f.endsWith(".md"))
    .map((f) => f.match(/^capitulo-(\d+)/)?.[1])
    .filter((c): c is string => c !== undefined)
    .sort((a, b) => parseInt(a) - parseInt(b))
  const hasEpilogo = files.includes("epilogo.md")
  const slugs = hasEpilogo ? [...chapters, "epilogo"] : chapters
  return slugs.map((s) => ({ capitulo: s }))
}

export function contoSlugs(): { personagem: string }[] {
  const contosDir = path.join(REPO_ROOT, "contos")
  if (!fs.existsSync(contosDir)) return []
  const files = fs.readdirSync(contosDir)
  return files
    .filter((f) => /^conto-/.test(f) && f.endsWith(".md"))
    .map((f) => f.replace(/^conto-/, "").replace(/\.md$/, ""))
    .sort()
    .map((s) => ({ personagem: s }))
}
