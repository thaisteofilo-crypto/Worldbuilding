import fs from 'fs'
import path from 'path'
import os from 'os'
import { getBibliaItems, getContosItems, getLivroItems } from '@/lib/content'
import { getSiteContent } from '@/lib/site-content'
import { readLocalState } from '@/lib/local-state'
import { collectPublishConfigs, getPublishConfig, type PublishConfig } from '@/lib/document-publish'

export const OFFLINE = process.env.KORU_OFFLINE === '1' && process.env.NODE_ENV !== 'production'

/** Conteúdo do site; sem banco (ou se ele demorar), usa o estado local. */
export async function lerSite(): Promise<Record<string, string>> {
  if (OFFLINE) return readLocalState()
  const limite = new Promise<Record<string, string>>((r) => setTimeout(() => r(readLocalState()), 4000))
  return Promise.race([getSiteContent().catch(() => readLocalState()), limite])
}

export interface Texto {
  caminho: string
  titulo: string
  publicacao: PublishConfig
}
export interface GrupoTextos {
  nome: string
  textos: Texto[]
}

export function listarTextos(site: Record<string, string>): GrupoTextos[] {
  const t = (caminho: string, titulo: string): Texto => ({ caminho, titulo, publicacao: getPublishConfig(site, caminho) })
  return [
    {
      nome: 'Livro',
      textos: getLivroItems().map((i) =>
        t(i.slug === 'epilogo' ? 'livro/epilogo.md' : `livro/capitulo-${i.slug}.md`, i.title)),
    },
    { nome: 'Contos', textos: getContosItems().map((i) => t(`contos/conto-${i.slug}.md`, i.title)) },
    { nome: 'Bíblia do mundo', textos: getBibliaItems().map((i) => t(`biblia/${i.slug}.md`, i.title)) },
  ]
}

export function caminhoValido(c: string | undefined): c is string {
  return !!c && /^(livro|contos|biblia)\/[a-z0-9][a-z0-9-]*\.md$/.test(c)
}

export interface PrimeirosPassos {
  banco: boolean
  texto: boolean
  audio: boolean
}

/** Checklist "Seu site em 3 passos" (ADM-06). */
export async function lerPrimeirosPassos(site: Record<string, string>): Promise<PrimeirosPassos> {
  const banco = !OFFLINE && (await bancoResponde())
  // Texto publicado: alguma escolha explícita de "No ar" feita pela autora.
  const texto = [...collectPublishConfigs(site).values()].some((c) => c.state === 'published')
  return { banco, texto, audio: temAudio() }
}

async function bancoResponde(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !chave) return false
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: chave },
      signal: AbortSignal.timeout(3000),
      cache: 'no-store',
    })
    return res.ok
  } catch {
    return false
  }
}

function temAudio(): boolean {
  const pastaMidia = path.join(process.cwd(), 'public', 'media')
  try {
    if (fs.existsSync(pastaMidia) && fs.readdirSync(pastaMidia).some((f) => /\.(mp3|m4a|wav|ogg|aac)$/i.test(f))) return true
  } catch { /* ignore */ }
  const raiz = path.join(process.cwd(), 'content')
  for (const pasta of ['livro', 'contos', 'biblia']) {
    try {
      for (const f of fs.readdirSync(path.join(raiz, pasta))) {
        if (f.endsWith('.md') && fs.readFileSync(path.join(raiz, pasta, f), 'utf8').includes('<audio')) return true
      }
    } catch { /* ignore */ }
  }
  return false
}

/** Lê o arquivo de um texto (no modo sem banco, a cópia de teste vence). */
export function lerArquivoTexto(caminho: string): string | null {
  const candidatos: string[] = []
  if (OFFLINE) candidatos.push(path.join(os.tmpdir(), 'koru-offline-content', caminho))
  candidatos.push(path.join(process.cwd(), 'content', caminho))
  for (const c of candidatos) {
    try { if (fs.existsSync(c)) return fs.readFileSync(c, 'utf8') } catch { /* ignore */ }
  }
  // biblia/parte-01.md → biblia/parte-01-fisica-cosmologia.md
  const dir = path.join(process.cwd(), 'content', path.dirname(caminho))
  const base = path.basename(caminho, '.md')
  try {
    const f = fs.readdirSync(dir).find((n) => n.startsWith(base) && n.endsWith('.md'))
    if (f) return fs.readFileSync(path.join(dir, f), 'utf8')
  } catch { /* ignore */ }
  return null
}

export function audioDoTexto(caminho: string): string | null {
  const raw = lerArquivoTexto(caminho)
  return raw?.match(/<audio[^>]*\ssrc="([^"]+)"/)?.[1] ?? null
}
