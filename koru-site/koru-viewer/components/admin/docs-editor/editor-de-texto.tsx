'use client'

/**
 * Editor de textos no padrão Google Docs (ADM-05).
 *
 * Folha clara centrada, sem markdown à vista, barra fixa no topo (no celular,
 * uma linha rolável acima do teclado), salvamento automático, título editável
 * na própria linha, estrutura recolhível, contagem de palavras, histórico de
 * versões, colagem limpa e imagens/áudios por arrastar ou colar. O arquivo de
 * `content/` volta idêntico quando nada mudou (ver markdown-sem-perda.ts).
 */
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import { Extension } from '@tiptap/core'
import { ArrowCounterClockwiseIcon as ArrowCounterClockwise } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { ArrowClockwiseIcon as ArrowClockwise } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { TextBIcon as TextB } from '@phosphor-icons/react/dist/csr/TextB'
import { TextUnderlineIcon as TextUnderline } from '@phosphor-icons/react/dist/csr/TextUnderline'
import { ListBulletsIcon as ListBullets } from '@phosphor-icons/react/dist/csr/ListBullets'
import { ListNumbersIcon as ListNumbers } from '@phosphor-icons/react/dist/csr/ListNumbers'
import { QuotesIcon as Quotes } from '@phosphor-icons/react/dist/csr/Quotes'
import { LinkSimpleIcon as LinkSimple } from '@phosphor-icons/react/dist/csr/LinkSimple'
import { TextAlignLeftIcon as TextAlignLeft } from '@phosphor-icons/react/dist/csr/TextAlignLeft'
import { TextAlignCenterIcon as TextAlignCenter } from '@phosphor-icons/react/dist/csr/TextAlignCenter'
import { TextAlignRightIcon as TextAlignRight } from '@phosphor-icons/react/dist/csr/TextAlignRight'
import { TextAlignJustifyIcon as TextAlignJustify } from '@phosphor-icons/react/dist/csr/TextAlignJustify'
import { EraserIcon as Eraser } from '@phosphor-icons/react/dist/csr/Eraser'
import { ImageSquareIcon as ImageSquare } from '@phosphor-icons/react/dist/csr/ImageSquare'
import { WaveformIcon as Waveform } from '@phosphor-icons/react/dist/csr/Waveform'
import { ClockCounterClockwiseIcon as ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise'
import { ListDashesIcon as ListDashes } from '@phosphor-icons/react/dist/csr/ListDashes'
import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { DotsThreeVerticalIcon as DotsThreeVertical } from '@phosphor-icons/react/dist/csr/DotsThreeVertical'
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X'
import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle'
import { CloudSlashIcon as CloudSlash } from '@phosphor-icons/react/dist/csr/CloudSlash'
import { CircleNotchIcon as CircleNotch } from '@phosphor-icons/react/dist/csr/CircleNotch'
import { TextAaIcon as TextAa } from '@phosphor-icons/react/dist/csr/TextAa'
import { criarExtensoes, type Alinhamento } from './extensions'
import { MarkdownSemPerda, type MapaOriginal } from './markdown-sem-perda'
import {
  abrirArquivo, fecharArquivo, ajustarFinal, lerTitulo, trocarTitulo,
  contarPalavras, minutosDeLeitura, type ArquivoMd,
} from './arquivo-md'
import { limparHtmlColado } from './colar-limpo'
import {
  listarVersoes, guardarVersao, guardarRascunhoLocal, lerRascunhoLocal, apagarRascunhoLocal, type Versao,
} from './versoes'
import { publishKey, getPublishConfig, serializePublishConfig, type PublishConfig } from '@/lib/document-publish'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import styles from './folha.module.css'

type Estado = 'carregando' | 'salvo' | 'pendente' | 'salvando' | 'erro' | 'sem-conexao'

const ESPERA_AUTOSAVE_MS = 1200
const MOTIVO: Record<string, string> = {
  abertura: 'Ao abrir o texto',
  escrita: 'Enquanto você escrevia',
  'antes de restaurar': 'Antes de restaurar outra versão',
  'publicação': 'Ao publicar',
}
const FORMATOS_IMAGEM = /^image\/(png|jpe?g|webp|gif|avif)$/
const FORMATOS_AUDIO = /^audio\//

interface Props {
  caminho: string
  rotulo: string
  /**
   * Modo embutido na página do documento (ADM-05): o arquivo chega pronto e
   * cada gravação sai por `onSalvar`. Título, publicação e "voltar" ficam
   * com a página; aqui ficam só a folha, a barra e os painéis.
   */
  inicial?: string
  onSalvar?: (raw: string) => Promise<boolean>
}

/* ── atalhos extras do Google Docs ───────────────────────────────────────── */
function criarAtalhos(acoes: React.RefObject<{ link: () => void; contar: () => void; salvar: () => void }>) {
  return Extension.create({
    name: 'atalhosDocs',
    addKeyboardShortcuts() {
      return {
        'Mod-k': () => { acoes.current?.link(); return true },
        'Mod-Shift-c': () => { acoes.current?.contar(); return true },
        'Mod-s': () => { acoes.current?.salvar(); return true },
        'Mod-\\': () => this.editor.chain().focus().unsetAllMarks().clearNodes().run(),
      }
    },
  })
}

function formatarData(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso))
}

function estiloAtual(editor: Editor | null): string {
  if (!editor) return 'p'
  for (const n of [1, 2, 3, 4] as const) if (editor.isActive('heading', { level: n })) return `h${n}`
  return 'p'
}

function alinhamentoAtual(editor: Editor | null): Alinhamento {
  if (!editor) return 'left'
  const attrs = editor.isActive('heading') ? editor.getAttributes('heading') : editor.getAttributes('paragraph')
  return (attrs.textAlign as Alinhamento) || 'left'
}

interface ItemEstrutura { nivel: number; texto: string; pos: number }

function lerEstrutura(editor: Editor): ItemEstrutura[] {
  const itens: ItemEstrutura[] = []
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'heading') {
      itens.push({ nivel: node.attrs.level, texto: node.textContent || 'Título sem texto', pos })
      return false
    }
    return node.type.name === 'doc'
  })
  return itens
}

/* ── botão da barra ──────────────────────────────────────────────────────── */
function Botao({
  rotulo, atalho, ativo, onClick, children, desativado,
}: {
  rotulo: string; atalho?: string; ativo?: boolean; onClick: () => void; children: React.ReactNode; desativado?: boolean
}) {
  // Mesmo seletor segmentado do leitor (IDV-04/IDV-08): sem estilo próprio do admin.
  return (
    <Button
      variant="segmentado"
      size="icone"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={desativado}
      aria-label={rotulo}
      aria-pressed={ativo ?? undefined}
      title={atalho ? `${rotulo} (${atalho})` : rotulo}
    >
      {children}
    </Button>
  )
}

function Divisor() {
  return <Separator orientation="vertical" suave className="mx-1 !h-6 !self-center" />
}

/** Abaixo disso é arredondamento da viewport, não teclado. */
const TECLADO_MIN_PX = 100

export function EditorDeTexto({ caminho, rotulo, inicial, onSalvar }: Props) {
  const embutido = inicial !== undefined
  const conversor = useMemo(() => new MarkdownSemPerda(criarExtensoes()), [])
  const arqRef = useRef<ArquivoMd | null>(null)
  const mapaRef = useRef<MapaOriginal | null>(null)
  const cabecalhoRef = useRef('')
  const salvoRef = useRef<string>('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const emVooRef = useRef<Promise<void> | null>(null)
  const acoesRef = useRef({ link: () => {}, contar: () => {}, salvar: () => {} })

  const [estado, setEstado] = useState<Estado>('carregando')
  const [erroCarregar, setErroCarregar] = useState<string | null>(null)
  const [titulo, setTitulo] = useState(rotulo)
  const [mostrarEstrutura, setMostrarEstrutura] = useState(false)
  const [estrutura, setEstrutura] = useState<ItemEstrutura[]>([])
  const [painel, setPainel] = useState<null | 'historico' | 'contagem' | 'link' | 'menu'>(null)
  const [versoes, setVersoes] = useState<Versao[]>([])
  const [linkUrl, setLinkUrl] = useState('')
  const [aviso, setAviso] = useState<{ texto: string; desfazer?: () => void } | null>(null)
  const [recuperar, setRecuperar] = useState<{ raw: string; em: string } | null>(null)
  const [publicacao, setPublicacao] = useState<PublishConfig>({ state: 'published', at: null })
  const [enviando, setEnviando] = useState<string | null>(null)
  const [arrastando, setArrastando] = useState(false)
  const [, forcarRender] = useState(0)
  const [tecladoOffset, setTecladoOffset] = useState(0)
  const inputImagem = useRef<HTMLInputElement>(null)
  const inputAudio = useRef<HTMLInputElement>(null)

  const atalhos = useMemo(() => criarAtalhos(acoesRef), [])

  /* ── montar o arquivo a partir do editor ── */
  const montarRaw = useCallback((ed: Editor): string | null => {
    const arq = arqRef.current
    if (!arq) return null
    const corpo = ajustarFinal(arq.corpo, conversor.serializar(ed.getJSON(), mapaRef.current))
    return fecharArquivo(arq, corpo, cabecalhoRef.current)
  }, [conversor])

  const aplicarArquivo = useCallback((ed: Editor, raw: string, emitir: boolean) => {
    const arq = abrirArquivo(raw)
    arqRef.current = arq
    mapaRef.current = conversor.mapear(arq.corpo)
    cabecalhoRef.current = arq.cabecalho
    setTitulo(lerTitulo(arq) ?? rotulo)
    ed.commands.setContent(conversor.parse(arq.corpo), { emitUpdate: emitir })
    setEstrutura(lerEstrutura(ed))
  }, [conversor, rotulo])

  /* ── salvar ── */
  const salvarAgora = useCallback(async (ed: Editor | null) => {
    if (!ed || !arqRef.current) return
    if (emVooRef.current) await emVooRef.current
    const raw = montarRaw(ed)
    if (raw === null || raw === salvoRef.current) {
      setEstado((e) => (e === 'pendente' ? 'salvo' : e))
      return
    }
    setEstado('salvando')
    guardarRascunhoLocal(caminho, raw)
    const tarefa = (async () => {
      try {
        if (onSalvar) {
          if (!(await onSalvar(raw))) throw new Error('salvar')
        } else {
          const res = await fetch('/api/editor', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: caminho, content: raw }),
          })
          if (!res.ok) throw new Error(String(res.status))
        }
        salvoRef.current = raw
        // O que acabou de ser salvo vira a nova base da ida e volta.
        const arq = abrirArquivo(raw)
        arqRef.current = arq
        mapaRef.current = conversor.mapear(arq.corpo)
        apagarRascunhoLocal(caminho)
        guardarVersao(caminho, raw, contarPalavras(ed.getText()), 'escrita')
        setEstado(montarRaw(ed) === raw ? 'salvo' : 'pendente')
      } catch {
        setEstado(navigator.onLine ? 'erro' : 'sem-conexao')
      }
    })()
    emVooRef.current = tarefa
    await tarefa
    emVooRef.current = null
  }, [caminho, conversor, montarRaw, onSalvar])

  const agendarSalvar = useCallback((ed: Editor) => {
    setEstado('pendente')
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => { void salvarAgora(ed) }, ESPERA_AUTOSAVE_MS)
  }, [salvarAgora])

  /* ── envio de imagem e áudio ── */
  const enviarArquivos = useCallback(async (ed: Editor, arquivos: File[], pos?: number) => {
    for (const arquivo of arquivos) {
      const ehImagem = FORMATOS_IMAGEM.test(arquivo.type)
      const ehAudio = FORMATOS_AUDIO.test(arquivo.type)
      if (!ehImagem && !ehAudio) {
        setAviso({ texto: `“${arquivo.name}” não é imagem nem áudio. Use JPG, PNG, WEBP, MP3, M4A ou WAV.` })
        continue
      }
      if (arquivo.size > 50 * 1024 * 1024) {
        setAviso({ texto: `“${arquivo.name}” passa de 50 MB. Tente uma versão menor.` })
        continue
      }
      setEnviando(ehImagem ? 'Enviando imagem…' : 'Enviando áudio…')
      try {
        const form = new FormData()
        form.append('file', arquivo)
        const res = await fetch('/api/editor/upload', { method: 'POST', body: form })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data.url) throw new Error()
        const node = ehImagem
          ? { type: 'image', attrs: { src: data.url, alt: arquivo.name.replace(/\.[^.]+$/, '') } }
          : { type: 'audio', attrs: { src: data.url } }
        if (typeof pos === 'number') ed.chain().focus().insertContentAt(pos, node).run()
        else ed.chain().focus().insertContent(node).run()
      } catch {
        setAviso({ texto: `Não deu para enviar “${arquivo.name}”. Confira a conexão e tente de novo.` })
      } finally {
        setEnviando(null)
      }
    }
  }, [])

  const enviarRef = useRef(enviarArquivos)
  enviarRef.current = enviarArquivos
  const editorRef = useRef<Editor | null>(null)
  const raizRef = useRef<HTMLDivElement>(null)

  const editor = useEditor({
    extensions: [...criarExtensoes(), atalhos],
    immediatelyRender: false,
    editorProps: {
      attributes: {
        // Anel de 2px no próprio contenteditable (A11Y-03): a área de texto é
        // o contêiner focável; o cursor de texto mostra o ponto, o anel mostra
        // que o foco está no texto e não na barra de ferramentas.
        class: 'rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink',
        'aria-label': 'Texto',
        'aria-multiline': 'true',
        role: 'textbox',
        spellcheck: 'true',
        lang: 'pt-BR',
      },
      transformPastedHTML: limparHtmlColado,
      scrollThreshold: { top: 80, bottom: 140, left: 0, right: 0 },
      scrollMargin: { top: 80, bottom: 140, left: 0, right: 0 },
      handlePaste: (_view, event) => {
        const arquivos = Array.from(event.clipboardData?.files ?? [])
        if (!arquivos.length) return false
        const ed = editorRef.current
        if (!ed) return false
        void enviarRef.current(ed, arquivos)
        return true
      },
      handleDrop: (view, event, _slice, moved) => {
        setArrastando(false)
        const arquivos = Array.from((event as DragEvent).dataTransfer?.files ?? [])
        if (moved || !arquivos.length) return false
        const ed = editorRef.current
        if (!ed) return false
        const coords = view.posAtCoords({ left: (event as DragEvent).clientX, top: (event as DragEvent).clientY })
        event.preventDefault()
        void enviarRef.current(ed, arquivos, coords?.pos)
        return true
      },
    },
    onUpdate: ({ editor: ed }) => {
      agendarSalvar(ed)
      setEstrutura(lerEstrutura(ed))
    },
    onSelectionUpdate: () => forcarRender((n) => n + 1),
    onTransaction: () => forcarRender((n) => n + 1),
  })

  editorRef.current = editor

  /* ── carregar o texto ── */
  useEffect(() => {
    if (!editor) return
    let cancelado = false
    ;(async () => {
      try {
        const [resTexto, resSite]: [Response | null, Response | null] = inicial !== undefined
          ? [null, null]
          : await Promise.all([
              fetch(`/api/editor?path=${encodeURIComponent(caminho)}`, { cache: 'no-store' }),
              fetch('/api/site-content').catch(() => null),
            ])
        const data = resTexto ? await resTexto.json().catch(() => ({})) : { content: inicial }
        if (cancelado) return
        if (resTexto && !resTexto.ok && resTexto.status !== 404) throw new Error()
        const raw: string = typeof data.content === 'string' ? data.content : ''
        salvoRef.current = raw
        aplicarArquivo(editor, raw, false)
        guardarVersao(caminho, raw, contarPalavras(editor.getText()), 'abertura')
        setVersoes(listarVersoes(caminho))
        const local = lerRascunhoLocal(caminho)
        if (local && local.raw !== raw) setRecuperar(local)
        if (resSite?.ok) {
          const site = await resSite.json().catch(() => ({ content: [] }))
          const mapa: Record<string, string> = {}
          for (const row of site.content ?? []) mapa[row.key] = row.value
          setPublicacao(getPublishConfig(mapa, caminho))
        }
        setEstado('salvo')
        if (process.env.NODE_ENV !== 'production') {
          // Gancho de teste (e2e): ida e volta e colagem dentro do navegador.
          ;(window as unknown as Record<string, unknown>).__koruEditor = {
            editor,
            montar: () => montarRaw(editor),
            idaEVolta: (md: string) => {
              const a = abrirArquivo(md)
              editor.commands.setContent(conversor.parse(a.corpo), { emitUpdate: false })
              const m = conversor.mapear(a.corpo)
              return fecharArquivo(a, ajustarFinal(a.corpo, conversor.serializar(editor.getJSON(), m)))
            },
            limpar: limparHtmlColado,
          }
        }
      } catch {
        if (!cancelado) setErroCarregar('Não deu para abrir este texto agora. Confira a conexão e tente de novo.')
      }
    })()
    return () => { cancelado = true }
  }, [editor, caminho, inicial, aplicarArquivo, conversor, montarRaw])

  /* ── ações por atalho ── */
  acoesRef.current = {
    link: () => {
      setLinkUrl(editor?.getAttributes('link').href ?? '')
      setPainel('link')
    },
    contar: () => setPainel((p) => (p === 'contagem' ? null : 'contagem')),
    salvar: () => { if (timerRef.current) clearTimeout(timerRef.current); void salvarAgora(editor) },
  }

  /* ── não perder nada ao sair ── */
  useEffect(() => {
    function antesDeSair(e: BeforeUnloadEvent) {
      if (estado === 'pendente' || estado === 'salvando' || estado === 'erro' || estado === 'sem-conexao') {
        if (editor) { const raw = montarRaw(editor); if (raw) guardarRascunhoLocal(caminho, raw) }
        e.preventDefault()
      }
    }
    function voltouConexao() { if (editor) void salvarAgora(editor) }
    window.addEventListener('beforeunload', antesDeSair)
    window.addEventListener('online', voltouConexao)
    return () => {
      window.removeEventListener('beforeunload', antesDeSair)
      window.removeEventListener('online', voltouConexao)
    }
  }, [estado, editor, caminho, montarRaw, salvarAgora])

  /* ── barra acima do teclado no celular ── */
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const atualizar = () => setTecladoOffset(Math.max(0, window.innerHeight - vv.height - vv.offsetTop))
    vv.addEventListener('resize', atualizar)
    vv.addEventListener('scroll', atualizar)
    atualizar()
    return () => { vv.removeEventListener('resize', atualizar); vv.removeEventListener('scroll', atualizar) }
  }, [])

  /* ── com o teclado aberto, a linha digitada fica acima da barra (ADM-05) ── */
  useEffect(() => {
    if (!editor || tecladoOffset < TECLADO_MIN_PX) return
    const manterVisivel = () => {
      const { head } = editor.state.selection
      let base: number
      try { base = editor.view.coordsAtPos(head).bottom } catch { return }
      const limite = window.innerHeight - tecladoOffset - 56 // barra móvel (~48px) + folga
      if (base > limite) window.scrollBy(0, base - limite)
    }
    manterVisivel()
    editor.on('selectionUpdate', manterVisivel)
    editor.on('update', manterVisivel)
    return () => { editor.off('selectionUpdate', manterVisivel); editor.off('update', manterVisivel) }
  }, [editor, tecladoOffset])

  /* ── Esc fecha o painel aberto ── */
  useEffect(() => {
    if (!painel) return
    // escopado ao container do editor (A11Y-04): não intercepta Esc fora dele
    const raiz = raizRef.current
    if (!raiz) return
    const fechar = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPainel(null); editorRef.current?.commands.focus() } }
    raiz.addEventListener('keydown', fechar)
    return () => raiz.removeEventListener('keydown', fechar)
  }, [painel])

  /* ── aviso some sozinho ── */
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), aviso.desfazer ? 8000 : 5000)
    return () => clearTimeout(t)
  }, [aviso])

  /* ── comandos ── */
  const ed = editor
  const mudarEstilo = (v: string) => {
    if (!ed) return
    const c = ed.chain().focus()
    if (v === 'p') c.setParagraph().run()
    else c.setHeading({ level: Number(v.slice(1)) as 1 | 2 | 3 | 4 }).run()
  }
  const alinhar = (a: Alinhamento) => {
    if (!ed) return
    const valor = a === 'left' ? null : a
    ed.chain().focus().updateAttributes('paragraph', { textAlign: valor }).updateAttributes('heading', { textAlign: valor }).run()
  }
  const aplicarLink = () => {
    if (!ed) return
    const url = linkUrl.trim()
    if (!url) ed.chain().focus().extendMarkRange('link').unsetLink().run()
    else {
      const href = /^(https?:|mailto:|\/|#)/i.test(url) ? url : `https://${url}`
      if (ed.state.selection.empty && !ed.isActive('link')) {
        ed.chain().focus().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href } }] }).run()
      } else ed.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    setPainel(null)
  }
  const irPara = (pos: number) => {
    if (!ed) return
    ed.chain().focus().setTextSelection(pos + 1).run()
    const dom = ed.view.nodeDOM(pos) as HTMLElement | null
    dom?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (window.innerWidth < 1024) setMostrarEstrutura(false)
  }
  const restaurar = (v: Versao) => {
    if (!ed) return
    const atual = montarRaw(ed)
    if (atual) guardarVersao(caminho, atual, contarPalavras(ed.getText()), 'antes de restaurar', { forcar: true })
    aplicarArquivo(ed, v.raw, true)
    setVersoes(listarVersoes(caminho))
    setPainel(null)
    setAviso({
      texto: `Versão de ${formatarData(v.em)} restaurada.`,
      desfazer: atual ? () => { aplicarArquivo(ed, atual, true); setVersoes(listarVersoes(caminho)) } : undefined,
    })
  }
  const mudarTitulo = (t: string) => {
    setTitulo(t)
    if (!arqRef.current || !ed) return
    cabecalhoRef.current = trocarTitulo({ ...arqRef.current, cabecalho: cabecalhoRef.current }, t)
    agendarSalvar(ed)
  }
  const gravarPublicacao = async (cfg: PublishConfig) => {
    const res = await fetch('/api/site-content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: publishKey(caminho), value: serializePublishConfig(cfg) }),
    })
    if (!res.ok) throw new Error()
    setPublicacao(cfg)
  }
  const publicar = async () => {
    if (!ed) return
    if (timerRef.current) clearTimeout(timerRef.current)
    await salvarAgora(ed)
    const anterior = publicacao
    try {
      await gravarPublicacao({ state: 'published', at: null })
      const raw = montarRaw(ed)
      if (raw) guardarVersao(caminho, raw, contarPalavras(ed.getText()), 'publicação', { forcar: true })
      setVersoes(listarVersoes(caminho))
      setAviso({
        texto: 'Publicado. Já aparece para quem lê.',
        desfazer: () => { void gravarPublicacao(anterior).then(() => setAviso({ texto: 'Voltou a ser rascunho.' })) },
      })
    } catch {
      setAviso({ texto: 'Não deu para publicar agora. O texto está salvo; tente de novo em instantes.' })
    }
  }

  const palavras = ed ? contarPalavras(ed.getText()) : 0
  const selecao = ed && !ed.state.selection.empty
    ? contarPalavras(ed.state.doc.textBetween(ed.state.selection.from, ed.state.selection.to, ' '))
    : 0
  const estilo = estiloAtual(ed)
  const alinhamento = alinhamentoAtual(ed)
  const noAr = publicacao.state === 'published'

  const textoEstado: Record<Estado, React.ReactNode> = {
    carregando: <>Abrindo…</>,
    salvo: <><CheckCircle size={14} aria-hidden /> Salvo</>,
    pendente: <>Salvando…</>,
    salvando: <><CircleNotch size={14} className="animate-spin" aria-hidden /> Salvando…</>,
    erro: <><CloudSlash size={14} aria-hidden /> Não salvou. Tentando de novo…</>,
    'sem-conexao': <><CloudSlash size={14} aria-hidden /> Sem internet. Guardado neste aparelho.</>,
  }

  // Erro de rede: tenta de novo sozinho a cada 10 s.
  useEffect(() => {
    if (estado !== 'erro' && estado !== 'sem-conexao') return
    const t = setTimeout(() => { if (editor) void salvarAgora(editor) }, 10000)
    return () => clearTimeout(t)
  }, [estado, editor, salvarAgora])

  const barra = (
    <>
      <Botao rotulo="Desfazer" atalho="Ctrl+Z" onClick={() => ed?.chain().focus().undo().run()} desativado={!ed?.can().undo()}>
        <ArrowCounterClockwise size={18} />
      </Botao>
      <Botao rotulo="Refazer" atalho="Ctrl+Y" onClick={() => ed?.chain().focus().redo().run()} desativado={!ed?.can().redo()}>
        <ArrowClockwise size={18} />
      </Botao>
      <Divisor />
      {/* a barra é montada duas vezes (desktop e celular): aria-label em vez de id fixo */}
      <select
        aria-label="Estilo do parágrafo"
        value={estilo}
        onChange={(e) => mudarEstilo(e.target.value)}
        className="h-11 min-w-11 shrink-0 rounded-md border border-ink bg-paper px-2 text-base text-ink md:text-sm"
        title="Estilo do parágrafo (Ctrl+Alt+0 a 3)"
      >
        <option value="p">Texto normal</option>
        <option value="h1">Título 1</option>
        <option value="h2">Título 2</option>
        <option value="h3">Título 3</option>
        {estilo === 'h4' && <option value="h4">Título 4</option>}
      </select>
      <Divisor />
      <Botao rotulo="Negrito" atalho="Ctrl+B" ativo={ed?.isActive('bold')} onClick={() => ed?.chain().focus().toggleBold().run()}>
        <TextB size={18} weight={ed?.isActive('bold') ? 'bold' : 'regular'} />
      </Botao>
      <Botao rotulo="Sublinhado" atalho="Ctrl+U" ativo={ed?.isActive('underline')} onClick={() => ed?.chain().focus().toggleUnderline().run()}>
        <TextUnderline size={18} weight={ed?.isActive('underline') ? 'bold' : 'regular'} />
      </Botao>
      <Botao rotulo="Link" atalho="Ctrl+K" ativo={ed?.isActive('link')} onClick={() => acoesRef.current.link()}>
        <LinkSimple size={18} />
      </Botao>
      <Divisor />
      <Botao rotulo="Alinhar à esquerda" ativo={alinhamento === 'left'} onClick={() => alinhar('left')}>
        <TextAlignLeft size={18} />
      </Botao>
      <Botao rotulo="Centralizar" ativo={alinhamento === 'center'} onClick={() => alinhar('center')}>
        <TextAlignCenter size={18} />
      </Botao>
      <Botao rotulo="Alinhar à direita" ativo={alinhamento === 'right'} onClick={() => alinhar('right')}>
        <TextAlignRight size={18} />
      </Botao>
      <Botao rotulo="Justificar" ativo={alinhamento === 'justify'} onClick={() => alinhar('justify')}>
        <TextAlignJustify size={18} />
      </Botao>
      <Divisor />
      <Botao rotulo="Lista com marcadores" atalho="Ctrl+Shift+8" ativo={ed?.isActive('bulletList')} onClick={() => ed?.chain().focus().toggleBulletList().run()}>
        <ListBullets size={18} />
      </Botao>
      <Botao rotulo="Lista numerada" atalho="Ctrl+Shift+7" ativo={ed?.isActive('orderedList')} onClick={() => ed?.chain().focus().toggleOrderedList().run()}>
        <ListNumbers size={18} />
      </Botao>
      <Botao rotulo="Citação" atalho="Ctrl+Shift+B" ativo={ed?.isActive('blockquote')} onClick={() => ed?.chain().focus().toggleBlockquote().run()}>
        <Quotes size={18} />
      </Botao>
      <Botao rotulo="Limpar formatação" atalho="Ctrl+\" onClick={() => ed?.chain().focus().unsetAllMarks().clearNodes().run()}>
        <Eraser size={18} />
      </Botao>
      <Divisor />
      <Botao rotulo="Inserir imagem" onClick={() => inputImagem.current?.click()}>
        <ImageSquare size={18} />
      </Botao>
      <Botao rotulo="Inserir áudio" onClick={() => inputAudio.current?.click()}>
        <Waveform size={18} />
      </Botao>
    </>
  )

  if (erroCarregar) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-paper p-6">
        <div className="max-w-sm text-center space-y-4">
          <p className="text-ink">{erroCarregar}</p>
          <Button type="button" onClick={() => location.reload()}>
            Tentar de novo
          </Button>
          <p><Link href="/admin" className="text-sm text-ink-soft underline">Voltar para Textos</Link></p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={raizRef}
      data-slot="editor-docs"
      className={embutido
        ? 'relative flex h-[80svh] flex-col overflow-hidden rounded-sm border border-ink bg-paper'
        : 'fixed inset-0 z-40 flex flex-col bg-paper'}
    >
      {/* ── cabeçalho: voltar · título · salvo · publicar ── */}
      <header className={`flex items-center gap-2 border-b border-ink bg-paper px-2 py-2 md:px-4 ${embutido ? '' : 'pt-[max(0.5rem,env(safe-area-inset-top))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]'}`}>
        <Link
          href="/admin"
          hidden={embutido}
          aria-label="Voltar para Textos"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-ink bg-mist-100 text-ink hover:bg-mist-200"
        >
          <ArrowLeft size={18} />
        </Link>
        {embutido && <span className="flex-1" />}
        <div className="min-w-0 flex-1" hidden={embutido}>
          <label htmlFor="titulo-texto" className="sr-only">Título do texto</label>
          <input
            id="titulo-texto"
            value={titulo}
            onChange={(e) => mudarTitulo(e.target.value)}
            className="w-full truncate rounded-md border border-transparent bg-transparent px-2 py-1 text-base md:text-lg text-ink hover:border-ink focus:border-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
          <p
            role="status"
            aria-live="polite"
            className="flex items-center gap-1 overflow-hidden whitespace-nowrap px-2 text-xs text-ink-soft"
            data-estado={estado}
          >
            {textoEstado[estado]}
            <span aria-hidden className="mx-1">·</span>
            <span>{noAr ? 'No ar' : publicacao.state === 'scheduled' ? 'Agendado' : 'Rascunho'}</span>
          </p>
        </div>
        <div className="relative">
          <Button
            variant="segmentado"
            size="icone"
            aria-label="Mais opções"
            aria-expanded={painel === 'menu'}
            onClick={() => setPainel((p) => (p === 'menu' ? null : 'menu'))}
          >
            <DotsThreeVertical size={20} />
          </Button>
          {painel === 'menu' && (
            <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-64 rounded-md border border-ink bg-paper p-1 shadow-float">
              <button role="menuitem" type="button" onClick={() => { setMostrarEstrutura((v) => !v); setPainel(null) }} className="flex w-full items-center gap-2 rounded-sm px-3 py-2.5 text-left text-sm text-ink hover:bg-mist-100">
                <ListDashes size={16} aria-hidden /> {mostrarEstrutura ? 'Esconder estrutura' : 'Mostrar estrutura'}
              </button>
              <button role="menuitem" type="button" onClick={() => setPainel('contagem')} className="flex w-full items-center gap-2 rounded-sm px-3 py-2.5 text-left text-sm text-ink hover:bg-mist-100">
                <TextAa size={16} aria-hidden /> Contagem de palavras <span className="ml-auto text-xs text-ink-soft">Ctrl+Shift+C</span>
              </button>
              <button role="menuitem" type="button" onClick={() => { setVersoes(listarVersoes(caminho)); setPainel('historico') }} className="flex w-full items-center gap-2 rounded-sm px-3 py-2.5 text-left text-sm text-ink hover:bg-mist-100">
                <ClockCounterClockwise size={16} aria-hidden /> Histórico de versões
              </button>
            </div>
          )}
        </div>
        <Button
          variant="segmentado"
          size="icone"
          aria-label="Histórico de versões"
          title="Histórico de versões"
          onClick={() => { setVersoes(listarVersoes(caminho)); setPainel((p) => (p === 'historico' ? null : 'historico')) }}
          className="hidden md:inline-flex"
        >
          <ClockCounterClockwise size={18} />
        </Button>
        <Button
          type="button"
          size="compacto"
          onClick={publicar}
          hidden={embutido}
          disabled={estado === 'carregando'}
        >
          <span className="md:hidden">Publicar</span>
          <span className="hidden md:inline">{noAr ? 'Publicar alterações' : 'Publicar'}</span>
        </Button>
      </header>

      {/* ── barra de ferramentas: fixa no topo (desktop) ── */}
      <div role="toolbar" aria-label="Formatação" className="hidden md:flex items-center gap-0.5 overflow-x-auto border-b border-ink bg-paper px-3 py-1">
        <Botao rotulo={mostrarEstrutura ? 'Esconder estrutura' : 'Mostrar estrutura'} ativo={mostrarEstrutura} onClick={() => setMostrarEstrutura((v) => !v)}>
          <ListDashes size={18} />
        </Botao>
        <Divisor />
        {barra}
      </div>

      {recuperar && (
        <div className="flex flex-wrap items-center gap-3 border-b border-ink bg-mist-100 px-4 py-2 text-sm text-ink">
          <span>Há uma versão de {formatarData(recuperar.em)} que não chegou a ser salva neste aparelho.</span>
          <Button type="button" size="compacto" onClick={() => { if (ed) { aplicarArquivo(ed, recuperar.raw, true) } setRecuperar(null) }}>
            Recuperar
          </Button>
          <Button variant="secundaria" size="compacto" onClick={() => { apagarRascunhoLocal(caminho); setRecuperar(null) }}>
            Descartar
          </Button>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1">
        {/* ── estrutura (outline) ── */}
        {mostrarEstrutura && (
          <nav aria-label="Estrutura do texto" className="absolute inset-y-0 left-0 z-30 w-72 max-w-[85vw] overflow-y-auto border-r border-ink bg-paper p-3 lg:static lg:z-auto">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-medium text-ink">Estrutura</h2>
              <Button variant="segmentado" size="icone" aria-label="Fechar estrutura" onClick={() => setMostrarEstrutura(false)}>
                <X size={16} />
              </Button>
            </div>
            {estrutura.length === 0 ? (
              <p className="text-sm text-ink-soft">Os títulos do texto aparecem aqui. Use “Título 1, 2 ou 3” para criar um.</p>
            ) : (
              <ul className="space-y-0.5">
                {estrutura.map((item, i) => (
                  <li key={`${item.pos}-${i}`}>
                    <button
                      type="button"
                      onClick={() => irPara(item.pos)}
                      style={{ paddingLeft: `${(item.nivel - 1) * 12 + 8}px` }}
                      className="block w-full truncate rounded-sm py-1.5 pr-2 text-left text-sm text-ink-soft hover:bg-mist-100 hover:text-ink"
                    >
                      {item.texto}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </nav>
        )}

        {/* ── mesa com a folha ── */}
        <div
          id="mesa-do-texto"
          className={`${styles.mesa} min-w-0 flex-1 overflow-y-auto`}
          onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setArrastando(true) } }}
          onDragLeave={() => setArrastando(false)}
          style={{ paddingBottom: `calc(${tecladoOffset}px + 6rem)` }}
        >
          <div className={`${styles.folha} ${arrastando ? styles.arrastando : ''} mx-auto my-0 min-h-full w-full max-w-[816px] px-5 py-8 md:my-6 md:min-h-[1056px] md:px-[72px] md:py-[72px]`}>
            {estado === 'carregando' && <p className="text-sm text-ink-soft">Abrindo o texto…</p>}
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* ── histórico de versões ── */}
        {painel === 'historico' && (
          <aside aria-label="Histórico de versões" className="absolute inset-y-0 right-0 z-30 flex w-80 max-w-[90vw] flex-col border-l border-ink bg-paper">
            <div className="flex items-center justify-between border-b border-ink p-3">
              <h2 className="text-sm font-medium text-ink">Histórico de versões</h2>
              <Button variant="segmentado" size="icone" aria-label="Fechar histórico" onClick={() => setPainel(null)}>
                <X size={16} />
              </Button>
            </div>
            <p className="px-3 pt-3 text-xs text-ink-soft">
              Versões guardadas neste aparelho. Restaurar guarda antes a versão atual, então dá para voltar.
            </p>
            {versoes.length === 0 ? (
              <p className="p-3 text-sm text-ink-soft">Ainda não há versões. Elas aparecem enquanto você escreve.</p>
            ) : (
              <ol className="flex-1 space-y-1 overflow-y-auto p-3">
                {versoes.map((v, i) => (
                  <li key={v.id} className="rounded-md border border-ink p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm text-ink">{formatarData(v.em)}</span>
                      <span className="text-xs text-ink-soft">{v.palavras} palavras</span>
                    </div>
                    <p className="text-xs text-ink-soft">{i === 0 ? 'Mais recente · ' : ''}{MOTIVO[v.motivo] ?? v.motivo}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-soft">{abrirArquivo(v.raw).corpo.replace(/[#*_>`-]/g, '').trim().slice(0, 140)}</p>
                    <Button type="button" variant="secundaria" size="compacto" onClick={() => restaurar(v)} className="mt-2">
                      Restaurar esta versão
                    </Button>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        )}
      </div>

      {/* ── barra no celular: linha rolável acima do teclado ── */}
      <div
        role="toolbar"
        aria-label="Formatação"
        className={`${styles.barraMovel} ${embutido && tecladoOffset < TECLADO_MIN_PX ? 'relative' : 'fixed inset-x-0 z-50'} flex items-center gap-0.5 overflow-x-auto border-t border-ink bg-paper px-2 py-1 md:hidden`}
        // Com o teclado aberto, a barra encosta nele mesmo no modo embutido (ADM-05).
        style={embutido && tecladoOffset < TECLADO_MIN_PX ? undefined : { bottom: tecladoOffset || 'var(--publicar-h, 0px)', paddingBottom: tecladoOffset ? undefined : 'max(0.25rem, env(safe-area-inset-bottom))' }}
      >
        <Botao rotulo={mostrarEstrutura ? 'Esconder estrutura' : 'Mostrar estrutura'} ativo={mostrarEstrutura} onClick={() => setMostrarEstrutura((v) => !v)}>
          <ListDashes size={18} />
        </Botao>
        <Botao rotulo="Histórico de versões" onClick={() => { setVersoes(listarVersoes(caminho)); setPainel('historico') }}>
          <ClockCounterClockwise size={18} />
        </Botao>
        <Divisor />
        {barra}
      </div>

      {/* ── link ── */}
      {painel === 'link' && (
        <div role="dialog" aria-label="Link" className="fixed left-1/2 top-28 z-50 w-[min(92vw,420px)] -translate-x-1/2 rounded-lg border border-ink bg-paper p-3 shadow-sheet">
          <form onSubmit={(e) => { e.preventDefault(); aplicarLink() }} className="flex flex-col gap-2">
            <label htmlFor="link-url" className="text-sm text-ink">Endereço do link</label>
            <input id="link-url" autoFocus value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="exemplo.com.br" className="h-11 rounded-md border border-ink bg-paper px-3 text-base text-ink md:text-sm" onKeyDown={(e) => { if (e.key === 'Escape') setPainel(null) }} />
            <div className="flex justify-end gap-2">
              {ed?.isActive('link') && (
                <Button variant="secundaria" size="compacto" onClick={() => { ed.chain().focus().extendMarkRange('link').unsetLink().run(); setPainel(null) }}>Tirar link</Button>
              )}
              <Button type="button" variant="secundaria" size="compacto" onClick={() => setPainel(null)}>Cancelar</Button>
              <Button type="submit" size="compacto">Aplicar</Button>
            </div>
          </form>
        </div>
      )}

      {/* ── contagem de palavras ── */}
      {painel === 'contagem' && (
        <div role="dialog" aria-label="Contagem de palavras" className="fixed left-1/2 top-28 z-50 w-[min(92vw,360px)] -translate-x-1/2 rounded-lg border border-ink bg-paper p-4 shadow-sheet">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">Contagem de palavras</h2>
            <Button variant="segmentado" size="icone" aria-label="Fechar contagem" onClick={() => setPainel(null)}><X size={16} /></Button>
          </div>
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-ink-soft">Palavras</dt><dd className="text-right text-ink">{palavras.toLocaleString('pt-BR')}</dd>
            {selecao > 0 && (<><dt className="text-ink-soft">Na seleção</dt><dd className="text-right text-ink">{selecao.toLocaleString('pt-BR')}</dd></>)}
            <dt className="text-ink-soft">Caracteres</dt><dd className="text-right text-ink">{(ed?.getText().length ?? 0).toLocaleString('pt-BR')}</dd>
            <dt className="text-ink-soft">Tempo de leitura</dt><dd className="text-right text-ink">{minutosDeLeitura(palavras)} min</dd>
          </dl>
        </div>
      )}

      {/* ── avisos (com desfazer) ── */}
      {(aviso || enviando) && (
        <div role="status" aria-live="polite" className="fixed left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-lg bg-ink px-4 py-3 text-sm text-paper shadow-sheet" style={{ bottom: `calc(${tecladoOffset}px + 4.5rem)` }}>
          <span>{enviando ?? aviso?.texto}</span>
          {aviso?.desfazer && !enviando && (
            <button type="button" onClick={() => { aviso.desfazer?.(); setAviso(null) }} className="font-medium underline underline-offset-2">Desfazer</button>
          )}
        </div>
      )}

      <input ref={inputImagem} type="file" aria-label="Enviar imagem" accept="image/*" hidden onChange={(e) => { if (ed && e.target.files) void enviarArquivos(ed, Array.from(e.target.files)); e.target.value = '' }} />
      <input ref={inputAudio} type="file" aria-label="Enviar áudio" accept="audio/*" hidden onChange={(e) => { if (ed && e.target.files) void enviarArquivos(ed, Array.from(e.target.files)); e.target.value = '' }} />
    </div>
  )
}
