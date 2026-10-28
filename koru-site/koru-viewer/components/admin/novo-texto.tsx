'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon as Plus } from '@phosphor-icons/react/dist/csr/Plus'
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X'
import { publishKey, serializePublishConfig } from '@/lib/document-publish'

function paraArquivo(nome: string) {
  return nome
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'sem-titulo'
}

/** "Novo texto": nasce rascunho e abre direto no editor (ADM-02 · ADM-05). */
export function NovoTexto({ proximoCapitulo }: { proximoCapitulo: number }) {
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [nome, setNome] = useState('')
  const [onde, setOnde] = useState<'contos' | 'livro' | 'biblia'>('contos')
  const [erro, setErro] = useState<string | null>(null)
  const [criando, setCriando] = useState(false)

  async function criar(e: React.FormEvent) {
    e.preventDefault()
    const titulo = nome.trim()
    if (!titulo) { setErro('Dê um nome ao texto.'); return }
    const base = paraArquivo(titulo)
    const caminho = onde === 'contos' ? `contos/conto-${base}.md`
      : onde === 'livro' ? `livro/capitulo-${String(proximoCapitulo).padStart(2, '0')}.md`
      : `biblia/${base}.md`
    setCriando(true)
    setErro(null)
    try {
      const atual = await fetch(`/api/editor?path=${encodeURIComponent(caminho)}`, { cache: 'no-store' })
      if (atual.ok) { setErro('Já existe um texto com esse nome. Escolha outro.'); setCriando(false); return }
      const res = await fetch('/api/editor', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: caminho, content: `---\ntitle: ${JSON.stringify(titulo)}\n---\n\n` }),
      })
      if (!res.ok) throw new Error()
      await fetch('/api/site-content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: publishKey(caminho), value: serializePublishConfig({ state: 'draft', at: null }) }),
      }).catch(() => null)
      router.push(`/admin/escrever?texto=${encodeURIComponent(caminho)}`)
    } catch {
      setErro('Não deu para criar o texto agora. Confira a conexão e tente de novo.')
      setCriando(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground"
        data-acao-primaria
      >
        <Plus size={16} aria-hidden /> Novo texto
      </button>
      {aberto && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setAberto(false)}>
          <form
            role="dialog"
            aria-label="Novo texto"
            onSubmit={criar}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg text-foreground">Novo texto</h2>
              <button type="button" aria-label="Fechar" onClick={() => setAberto(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="novo-nome" className="text-sm text-foreground">Nome</label>
              <input id="novo-nome" autoFocus value={nome} onChange={(e) => setNome(e.target.value)} className="h-11 w-full rounded-md border border-border bg-background px-3 text-foreground" />
            </div>
            <fieldset className="space-y-1.5">
              <legend className="text-sm text-foreground">Onde ele mora</legend>
              <div className="flex flex-wrap gap-2">
                {([['contos', 'Contos'], ['livro', 'Livro'], ['biblia', 'Bíblia do mundo']] as const).map(([v, r]) => (
                  <label key={v} className={`inline-flex min-h-11 cursor-pointer items-center rounded-md border px-4 text-sm ${onde === v ? 'border-primary text-foreground' : 'border-border text-muted-foreground'}`}>
                    <input type="radio" name="onde" value={v} checked={onde === v} onChange={() => setOnde(v)} className="sr-only" />
                    {r}
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">O texto nasce como rascunho: só aparece para quem lê depois de você publicar.</p>
            </fieldset>
            {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
            <button type="submit" disabled={criando} className="min-h-11 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">
              {criando ? 'Criando…' : 'Criar e abrir'}
            </button>
          </form>
        </div>
      )}
    </>
  )
}
