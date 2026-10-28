'use client'

/**
 * Configurações numa página só (ADM-06): seções em sanfona, controles
 * simples, uma linha de ajuda em cada, salvamento automático com aviso e
 * "Desfazer". O que pode tirar algo do ar pede confirmação antes.
 */
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { CaretDownIcon as CaretDown } from '@phosphor-icons/react/dist/csr/CaretDown'
import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle'
import { WarningCircleIcon as WarningCircle } from '@phosphor-icons/react/dist/csr/WarningCircle'

interface Valores {
  'site.title': string
  'hero.tagline': string
  'mundo.perguntas': string
}

type Chave = keyof Valores

async function gravar(chave: string, valor: string) {
  const res = await fetch('/api/site-content', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: chave, value: valor }),
  })
  if (!res.ok) throw new Error()
}

function Secao({ id, titulo, resumo, abertaInicial, children }: { id: string; titulo: string; resumo: string; abertaInicial?: boolean; children: React.ReactNode }) {
  const [aberta, setAberta] = useState(!!abertaInicial)
  // Abre a seção quando o link aponta para ela (ex.: /admin/configuracoes#banco).
  useEffect(() => {
    const ver = () => { if (location.hash === `#${id}`) setAberta(true) }
    const t = setTimeout(ver, 0)
    window.addEventListener('hashchange', ver)
    return () => { clearTimeout(t); window.removeEventListener('hashchange', ver) }
  }, [id])
  return (
    <section id={id} className="rounded-lg border border-border bg-card scroll-mt-20">
      <h2>
        <button
          type="button"
          aria-expanded={aberta}
          aria-controls={`${id}-conteudo`}
          onClick={() => setAberta((v) => !v)}
          className="flex min-h-14 w-full items-center gap-3 px-5 py-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium text-foreground">{titulo}</span>
            <span className="block text-sm text-muted-foreground">{resumo}</span>
          </span>
          <CaretDown size={18} aria-hidden className={`shrink-0 text-muted-foreground transition-transform ${aberta ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      {aberta && <div id={`${id}-conteudo`} className="space-y-6 border-t border-border px-5 py-5">{children}</div>}
    </section>
  )
}

export function ConfiguracoesForm({
  iniciais, bancoConectado, modoTeste, assistenteConfigurado,
}: {
  iniciais: Valores
  bancoConectado: boolean
  modoTeste: boolean
  assistenteConfigurado: boolean
}) {
  const [valores, setValores] = useState<Valores>(iniciais)
  const salvos = useRef<Valores>(iniciais)
  const timers = useRef<Partial<Record<Chave, ReturnType<typeof setTimeout>>>>({})
  const [aviso, setAviso] = useState<{ texto: string; erro?: boolean; desfazer?: () => void } | null>(null)
  const [confirmar, setConfirmar] = useState<null | { texto: string; ok: () => void }>(null)
  const [chave, setChave] = useState('')
  const [assistente, setAssistente] = useState(assistenteConfigurado)

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), aviso.desfazer ? 8000 : 5000)
    return () => clearTimeout(t)
  }, [aviso])

  async function salvar(k: Chave, v: string, rotulo: string) {
    const anterior = salvos.current[k]
    if (anterior === v) return
    try {
      await gravar(k, v)
      salvos.current = { ...salvos.current, [k]: v }
      setAviso({
        texto: `${rotulo}: salvo.`,
        desfazer: async () => {
          try {
            await gravar(k, anterior)
            salvos.current = { ...salvos.current, [k]: anterior }
            setValores((x) => ({ ...x, [k]: anterior }))
            setAviso({ texto: `${rotulo}: voltou ao que era.` })
          } catch {
            setAviso({ texto: 'Não deu para desfazer agora. Tente de novo.', erro: true })
          }
        },
      })
    } catch {
      setAviso({ texto: `${rotulo}: não deu para salvar. Confira a internet e tente de novo.`, erro: true })
    }
  }

  function mudarTexto(k: Chave, v: string, rotulo: string) {
    setValores((x) => ({ ...x, [k]: v }))
    if (timers.current[k]) clearTimeout(timers.current[k])
    timers.current[k] = setTimeout(() => void salvar(k, v, rotulo), 900)
  }

  function mudarPerguntas(ligar: boolean) {
    const aplicar = () => {
      setValores((x) => ({ ...x, 'mundo.perguntas': ligar ? 'on' : 'off' }))
      void salvar('mundo.perguntas', ligar ? 'on' : 'off', 'Perguntas ao mundo')
    }
    if (!ligar) {
      setConfirmar({
        texto: 'Desligar as perguntas ao mundo? Quem lê deixa de ver essa seção até você ligar de novo. Dá para desfazer em seguida.',
        ok: aplicar,
      })
    } else aplicar()
  }

  async function guardarChave() {
    const v = chave.trim()
    const fazer = async () => {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: v }),
      })
      const dados = await res.json().catch(() => ({}))
      if (!res.ok) { setAviso({ texto: dados.error ?? 'Não deu para guardar a chave agora.', erro: true }); return }
      setChave('')
      setAssistente(true)
      setAviso({ texto: dados.message ?? 'Chave guardada.' })
    }
    if (assistente) setConfirmar({ texto: 'Trocar a chave do assistente? A chave antiga deixa de ser usada.', ok: () => void fazer() })
    else void fazer()
  }

  const perguntasLigadas = valores['mundo.perguntas'] !== 'off'

  return (
    <div className="space-y-4">
      <Secao id="pagina-inicial" titulo="Página inicial" resumo="Título do site, texto de abertura e imagem do topo." abertaInicial>
        <div className="space-y-1.5">
          <label htmlFor="cfg-titulo" className="text-sm font-medium text-foreground">Título do site</label>
          <input
            id="cfg-titulo"
            value={valores['site.title']}
            onChange={(e) => mudarTexto('site.title', e.target.value, 'Título do site')}
            className="h-11 w-full rounded-md border border-border bg-background px-3 text-foreground"
          />
          <p className="text-sm text-muted-foreground">Aparece na aba do navegador e quando alguém compartilha o site.</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cfg-abertura" className="text-sm font-medium text-foreground">Texto de abertura</label>
          <textarea
            id="cfg-abertura"
            rows={3}
            value={valores['hero.tagline']}
            onChange={(e) => mudarTexto('hero.tagline', e.target.value, 'Texto de abertura')}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
          />
          <p className="text-sm text-muted-foreground">A frase que recebe quem chega na página inicial.</p>
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">Imagem do topo</p>
          <Link href="/admin/banners" className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm text-foreground hover:bg-muted">
            Trocar imagem da página inicial
          </Link>
          <p className="text-sm text-muted-foreground">Abre as imagens da página inicial; toque na imagem e escolha a nova.</p>
        </div>
      </Secao>

      <Secao id="leitura" titulo="Leitura" resumo="O que fica ligado para quem lê.">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p id="cfg-perguntas-rotulo" className="text-sm font-medium text-foreground">Perguntas ao mundo</p>
            <p className="text-sm text-muted-foreground">Deixa quem lê fazer perguntas sobre Korú e ver as respostas aprovadas.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={perguntasLigadas}
            aria-labelledby="cfg-perguntas-rotulo"
            onClick={() => mudarPerguntas(!perguntasLigadas)}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${perguntasLigadas ? 'bg-primary' : 'bg-muted-foreground/40'}`}
          >
            <span className={`inline-block h-5 w-5 rounded-full bg-background shadow transition-transform ${perguntasLigadas ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </Secao>

      <Secao id="assistente" titulo="Assistente de escrita" resumo={assistente ? 'Ligado.' : 'Desligado: falta a chave.'}>
        <div className="space-y-1.5">
          <label htmlFor="cfg-chave" className="text-sm font-medium text-foreground">{assistente ? 'Trocar a chave do assistente' : 'Chave do assistente'}</label>
          <div className="flex gap-2">
            <input
              id="cfg-chave"
              type="password"
              autoComplete="off"
              value={chave}
              onChange={(e) => setChave(e.target.value)}
              placeholder="sk-ant-…"
              className="h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-foreground"
            />
            <button type="button" onClick={() => void guardarChave()} disabled={!chave.trim()} className="min-h-11 rounded-md bg-primary px-4 text-sm text-primary-foreground disabled:opacity-50">
              Guardar
            </button>
          </div>
          <p className="text-sm text-muted-foreground">A chave vem da sua conta na Anthropic (console.anthropic.com). Ela liga as sugestões de escrita e as perguntas ao mundo.</p>
        </div>
      </Secao>

      <Secao id="banco" titulo="Banco de dados" resumo={bancoConectado ? 'Conectado.' : modoTeste ? 'Modo de teste, sem banco.' : 'Não conectado.'} abertaInicial={!bancoConectado}>
        <p className="flex items-center gap-2 text-sm text-foreground">
          {bancoConectado
            ? <><CheckCircle size={18} weight="fill" className="text-primary" aria-hidden /> O banco está conectado e respondendo.</>
            : <><WarningCircle size={18} className="text-destructive" aria-hidden /> O banco não está conectado.</>}
        </p>
        <p className="text-sm text-muted-foreground">
          O banco guarda as publicações, as imagens, os áudios e quem lê. {modoTeste
            ? 'Agora o painel está em modo de teste: o que você salva fica só neste computador.'
            : 'Para conectar, quem cuida do site preenche o endereço e a chave do banco nas configurações da hospedagem (Vercel) e publica de novo.'}
        </p>
      </Secao>

      {confirmar && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div role="alertdialog" aria-modal="true" aria-labelledby="confirmar-texto" className="w-full max-w-sm rounded-lg border border-border bg-card p-5 shadow-xl">
            <p id="confirmar-texto" className="text-[15px] text-foreground">{confirmar.texto}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setConfirmar(null)} className="min-h-11 rounded-md px-4 text-sm text-muted-foreground hover:bg-muted">Cancelar</button>
              <button type="button" onClick={() => { confirmar.ok(); setConfirmar(null) }} className="min-h-11 rounded-md bg-primary px-4 text-sm text-primary-foreground">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {aviso && (
        <div role="status" aria-live="polite" className={`fixed bottom-4 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-lg px-4 py-3 text-sm shadow-xl ${aviso.erro ? 'bg-destructive text-white' : 'bg-foreground text-background'}`}>
          <span>{aviso.texto}</span>
          {aviso.desfazer && (
            <button type="button" onClick={() => { const d = aviso.desfazer; setAviso(null); void d?.() }} className="font-medium underline underline-offset-2">Desfazer</button>
          )}
        </div>
      )}
    </div>
  )
}
