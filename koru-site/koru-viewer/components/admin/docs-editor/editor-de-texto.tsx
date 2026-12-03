'use client'

/**
 * Editor de textos (ADM-05, revisão 2026-11: "escrever de verdade").
 *
 * O texto corre na página numa coluna larga e centrada (36em, ~70 caracteres
 * no desktop), com a letra da leitura. Recursos aparecem só quando servem:
 * - barra discreta presa no alto (desktop), que some enquanto se digita e
 *   volta ao mexer o mouse; no celular, uma linha na base (acima do teclado);
 * - barra na seleção (desktop): título, negrito, link, citação;
 * - "+" no início de uma linha vazia (desktop): título, lista, citação,
 *   cena e imagem, para quem não sabe o markdown;
 * - markdown ao digitar (## , ### , > , - , 1. , ---) e atalhos (Ctrl+B,
 *   Ctrl+K, Ctrl+Alt+2/3, Ctrl+Alt+0, Ctrl+Shift+F para o modo foco);
 * - contagem, tempo de leitura e "Salvo há 3 s" num canto;
 * - modo foco (só o texto; Esc sai), estrutura lateral recolhível e prévia
 *   com a coluna e a letra exatas da leitura.
 * Salva sozinho; sem rede, guarda neste aparelho e tenta de novo. O arquivo
 * de `content/` volta idêntico quando nada mudou (ver markdown-sem-perda.ts).
 */
import Link from 'next/link'
import { memo, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import { BubbleMenu, FloatingMenu } from '@tiptap/react/menus'
import { Extension } from '@tiptap/core'
import { ArrowCounterClockwiseIcon as ArrowCounterClockwise } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { ArrowClockwiseIcon as ArrowClockwise } from '@phosphor-icons/react/dist/csr/ArrowClockwise'
import { TextBIcon as TextB } from '@phosphor-icons/react/dist/csr/TextB'
import { TextUnderlineIcon as TextUnderline } from '@phosphor-icons/react/dist/csr/TextUnderline'
import { TextHTwoIcon as TextHTwo } from '@phosphor-icons/react/dist/csr/TextHTwo'
import { TextHThreeIcon as TextHThree } from '@phosphor-icons/react/dist/csr/TextHThree'
import { ListBulletsIcon as ListBullets } from '@phosphor-icons/react/dist/csr/ListBullets'
import { ListNumbersIcon as ListNumbers } from '@phosphor-icons/react/dist/csr/ListNumbers'
import { QuotesIcon as Quotes } from '@phosphor-icons/react/dist/csr/Quotes'
import { MinusIcon as Minus } from '@phosphor-icons/react/dist/csr/Minus'
import { LinkSimpleIcon as LinkSimple } from '@phosphor-icons/react/dist/csr/LinkSimple'
import { EraserIcon as Eraser } from '@phosphor-icons/react/dist/csr/Eraser'
import { ImageSquareIcon as ImageSquare } from '@phosphor-icons/react/dist/csr/ImageSquare'
import { WaveformIcon as Waveform } from '@phosphor-icons/react/dist/csr/Waveform'
import { ClockCounterClockwiseIcon as ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise'
import { ListDashesIcon as ListDashes } from '@phosphor-icons/react/dist/csr/ListDashes'
import { ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { DotsThreeVerticalIcon as DotsThreeVertical } from '@phosphor-icons/react/dist/csr/DotsThreeVertical'
import { XIcon as X } from '@phosphor-icons/react/dist/csr/X'
import { PlusIcon as Plus } from '@phosphor-icons/react/dist/csr/Plus'
import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle'
import { CloudSlashIcon as CloudSlash } from '@phosphor-icons/react/dist/csr/CloudSlash'
import { CircleNotchIcon as CircleNotch } from '@phosphor-icons/react/dist/csr/CircleNotch'
import { TextAaIcon as TextAa } from '@phosphor-icons/react/dist/csr/TextAa'
import { EyeIcon as Eye } from '@phosphor-icons/react/dist/csr/Eye'
import { PencilSimpleIcon as PencilSimple } from '@phosphor-icons/react/dist/csr/PencilSimple'
import { CornersOutIcon as CornersOut } from '@phosphor-icons/react/dist/csr/CornersOut'
import { CornersInIcon as CornersIn } from '@phosphor-icons/react/dist/csr/CornersIn'
import { ArrowSquareOutIcon as ArrowSquareOut } from '@phosphor-icons/react/dist/csr/ArrowSquareOut'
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
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { EscolhaMenu, ItemMenu, MenuOpcoes, SeparadorMenu } from '../menu-opcoes'
import { SeletorArquivo } from '../seletor-arquivo'
import leitura from '@/components/leitura/leitura.module.css'
import styles from './folha.module.css'

type Estado = 'carregando' | 'salvo' | 'pendente' | 'salvando' | 'erro' | 'sem-conexao' | 'local'

const ESPERA_AUTOSAVE_MS = 1200
const MOTIVO: Record<string, string> = {
  abertura: 'Ao abrir o texto',
  escrita: 'Enquanto você escrevia',
  'antes de restaurar': 'Antes de restaurar outra versão',
  'publicação': 'Ao publicar',
}
const FORMATOS_IMAGEM = /^image\/(png|jpe?g|webp|gif|avif)$/
const FORMATOS_AUDIO = /^audio\//
/** A partir daqui a estrutura cabe na margem esquerda, ao lado da coluna. */
const LARGURA_MARGEM = '(min-width: 1400px)'

export interface ControleEditor {
  abrirHistorico: () => void
  /** Grava agora o que estiver pendente (sem esperar o autosave). */
  salvar: () => Promise<void>
}

interface Props {
  caminho: string
  rotulo: string
  /**
   * Modo embutido na página do documento (ADM-05): o arquivo chega pronto e
   * cada gravação sai por `onSalvar`. Título, publicação e "voltar" ficam
   * com a página; aqui ficam só o texto, as barras e os painéis.
   * `onSalvar` devolve `'local'` quando ainda não dá para gravar no site
   * (texto novo sem título): o texto fica guardado neste aparelho.
   */
  inicial?: string
  onSalvar?: (raw: string) => Promise<boolean | 'local'>
  /**
   * A página que embute o editor recebe aqui o histórico (o "Salvo" dela
   * abre as versões em 1 toque) e o "salvar agora".
   */
  controle?: RefObject<ControleEditor | null>
  /** Endereço do texto no site, para "Abrir no site" na prévia. */
  hrefLeitura?: string
  /** Só para o Storybook e testes: abre direto em foco ou prévia. */
  modoInicial?: 'foco' | 'previa'
}

/* ── atalhos extras ──────────────────────────────────────────────────────── */
type Acoes = { link: () => void; contar: () => void; salvar: () => void; foco: () => void; cena: () => void }
function criarAtalhos(acoes: React.RefObject<Acoes>) {
  return Extension.create({
    name: 'atalhosDocs',
    addKeyboardShortcuts() {
      return {
        'Mod-k': () => { acoes.current?.link(); return true },
        'Mod-Shift-c': () => { acoes.current?.contar(); return true },
        'Mod-s': () => { acoes.current?.salvar(); return true },
        'Mod-Shift-f': () => { acoes.current?.foco(); return true },
        'Mod-Shift-Enter': () => { acoes.current?.cena(); return true },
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

/** Setas, Home e End andam entre os botões da barra (role=toolbar). */
function navegarComSetas(e: React.KeyboardEvent<HTMLElement>) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  const itens = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)'))
    .filter((el) => el.offsetParent !== null)
  const i = itens.indexOf(document.activeElement as HTMLElement)
  if (i < 0 || !itens.length) return
  e.preventDefault()
  const n = itens.length
  const prox = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n
  itens[prox].focus()
  itens[prox].scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

/* ── botão redondo das barras ──────────────────────────────────────────────
 * R6 (UI-02, RESP-02): é o Button do sistema (segmentado, círculo de 44px em
 * qualquer largura), sem fio quando solto na barra; marcado (aria-pressed)
 * ganha o fundo e o fio de 2px do segmentado. */
const classeBotao = 'border-transparent bg-transparent hover:bg-mist-100 disabled:border-transparent disabled:text-ink-soft'

function Botao({
  rotulo, atalho, ativo, onClick, children, desativado,
}: {
  rotulo: string; atalho?: string; ativo?: boolean; onClick: () => void; children: React.ReactNode; desativado?: boolean
}) {
  return (
    <Button
      type="button"
      variant="segmentado"
      size="icone"
      className={classeBotao}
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
  return <span aria-hidden className="mx-1 h-5 w-px shrink-0 rounded-full bg-mist-200" />
}

/* ── "Salvo há 3 s": relógio próprio, para não redesenhar o editor a cada segundo ── */
const SalvoHa = memo(function SalvoHa({ em }: { em: number | null }) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    if (em === null) return
    const t = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [em])
  if (em === null) return <>Salvo</>
  const s = Math.max(0, Math.round((agora - em) / 1000))
  if (s < 5) return <>Salvo agora</>
  if (s < 60) return <>Salvo há {s} s</>
  const m = Math.floor(s / 60)
  if (m < 60) return <>Salvo há {m} min</>
  return <>Salvo às {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(em)}</>
})

/* Barra na seleção: referências estáveis (o BubbleMenu registra o plugin de novo a cada mudança). */
const OPCOES_BOLHA = { strategy: 'fixed', placement: 'top', offset: 10, flip: true, shift: { padding: 12 } } as const
function mostrarBolha({ editor: e, from, to }: { editor: Editor; from: number; to: number }) {
  return from !== to && e.isEditable && window.matchMedia('(min-width: 768px)').matches && !e.isActive('image') && !e.isActive('audio')
}

/* "+" na linha vazia: mesma lógica da bolha (referências estáveis). Fica na margem esquerda. */
const OPCOES_MAIS = { strategy: 'fixed', placement: 'left', offset: 12, flip: false, shift: { padding: 8 } } as const
function mostrarMais({ editor: e, state }: { editor: Editor; state: Editor['state'] }) {
  const { selection } = state
  const pai = selection.$anchor.parent
  return (
    e.isEditable && selection.empty && e.view.hasFocus() && pai.type.name === 'paragraph' && pai.content.size === 0 &&
    selection.$anchor.depth === 1 && window.matchMedia('(min-width: 768px)').matches
  )
}

function MenuMais({ editor, imagem }: { editor: Editor; imagem: () => void }) {
  const [aberto, setAberto] = useState(false)
  const opcoes = useMemo(() => ({ ...OPCOES_MAIS, onHide: () => setAberto(false) }), [])
  const fazer = (acao: () => void) => () => { acao(); setAberto(false) }
  const cadeia = () => editor.chain().focus()
  return (
    <FloatingMenu editor={editor} options={opcoes} shouldShow={mostrarMais} className="z-[80]">
      <div className="relative" onKeyDown={(e) => { if (e.key === 'Escape' && aberto) { e.stopPropagation(); setAberto(false); editor.commands.focus() } }}>
        <Button
          type="button"
          variant="segmentado"
          size="icone"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setAberto((a) => !a)}
          aria-expanded={aberto}
          aria-label={aberto ? 'Fechar opções da linha' : 'Inserir na linha'}
          title="Inserir na linha"
          className="group bg-paper"
        >
          <Plus size={18} aria-hidden className="transition-[rotate] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none group-aria-expanded:rotate-45" />
        </Button>
        {aberto && (
          <div
            role="toolbar"
            aria-label="Inserir na linha"
            onKeyDown={navegarComSetas}
            className="absolute left-full top-1/2 ml-2 flex -translate-y-1/2 origin-left items-center gap-0.5 rounded-full border border-ink bg-paper p-1 shadow-sheet transition-[scale,translate] duration-200 ease-[var(--ease-out)] starting:-translate-x-1 starting:scale-95 motion-reduce:transition-none"
          >
            <Botao rotulo="Título" atalho="## " onClick={fazer(() => cadeia().setHeading({ level: 2 }).run())}><TextHTwo size={18} /></Botao>
            <Botao rotulo="Subtítulo" atalho="### " onClick={fazer(() => cadeia().setHeading({ level: 3 }).run())}><TextHThree size={18} /></Botao>
            <Botao rotulo="Lista" atalho="- " onClick={fazer(() => cadeia().toggleBulletList().run())}><ListBullets size={18} /></Botao>
            <Botao rotulo="Lista numerada" atalho="1. " onClick={fazer(() => cadeia().toggleOrderedList().run())}><ListNumbers size={18} /></Botao>
            <Botao rotulo="Citação" atalho="> " onClick={fazer(() => cadeia().toggleBlockquote().run())}><Quotes size={18} /></Botao>
            <Botao rotulo="Divisão de cena" atalho="---" onClick={fazer(() => cadeia().setHorizontalRule().run())}><Minus size={18} /></Botao>
            <Divisor />
            <Botao rotulo="Imagem" onClick={fazer(imagem)}><ImageSquare size={18} /></Botao>
          </div>
        )}
      </div>
    </FloatingMenu>
  )
}

/** Abaixo disso é arredondamento da viewport, não teclado. */
const TECLADO_MIN_PX = 100

export function EditorDeTexto({ caminho, rotulo, inicial, onSalvar, controle, hrefLeitura, modoInicial }: Props) {
  const embutido = inicial !== undefined
  const conversor = useMemo(() => new MarkdownSemPerda(criarExtensoes()), [])
  const arqRef = useRef<ArquivoMd | null>(null)
  const mapaRef = useRef<MapaOriginal | null>(null)
  const cabecalhoRef = useRef('')
  const salvoRef = useRef<string>('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const emVooRef = useRef<Promise<void> | null>(null)
  const acoesRef = useRef<Acoes>({ link: () => {}, contar: () => {}, salvar: () => {}, foco: () => {}, cena: () => {} })

  const [estado, setEstado] = useState<Estado>('carregando')
  const [salvoEm, setSalvoEm] = useState<number | null>(null)
  const [erroCarregar, setErroCarregar] = useState<string | null>(null)
  const [titulo, setTitulo] = useState(rotulo)
  const [mostrarEstrutura, setMostrarEstrutura] = useState(false)
  const [estrutura, setEstrutura] = useState<ItemEstrutura[]>([])
  const [painel, setPainel] = useState<null | 'historico' | 'contagem' | 'link'>(null)
  const [foco, setFoco] = useState(modoInicial === 'foco')
  const [previa, setPrevia] = useState(modoInicial === 'previa')
  const [tocou, setTocou] = useState(false)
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
  const barraMovelRef = useRef<HTMLDivElement>(null)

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
    // Antes de tentar a rede, o texto já fica neste aparelho.
    guardarRascunhoLocal(caminho, raw)
    const tarefa = (async () => {
      try {
        if (onSalvar) {
          const r = await onSalvar(raw)
          if (r === 'local') { setEstado('local'); return }
          if (!r) throw new Error('salvar')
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
        setSalvoEm(Date.now())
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
  // A11Y-03/A11Y-12: chegou ao texto pelo teclado (Tab vindo do título da página ou de
  // qualquer lugar), o anel aparece; clicou ou tocou, some. Escuta no documento.
  useEffect(() => {
    const teclou = (e: KeyboardEvent) => { if (e.key === 'Tab' && raizRef.current) raizRef.current.dataset.anel = 'true' }
    const apontou = () => { if (raizRef.current?.dataset.anel) delete raizRef.current.dataset.anel }
    document.addEventListener('keydown', teclou, true)
    document.addEventListener('pointerdown', apontou, true)
    return () => {
      document.removeEventListener('keydown', teclou, true)
      document.removeEventListener('pointerdown', apontou, true)
    }
  }, [])


  const editor = useEditor({
    extensions: [...criarExtensoes(), atalhos],
    immediatelyRender: false,
    editorProps: {
      attributes: {
        'aria-label': 'Texto',
        'aria-multiline': 'true',
        role: 'textbox',
        spellcheck: 'true',
        lang: 'pt-BR',
      },
      transformPastedHTML: limparHtmlColado,
      scrollThreshold: { top: 140, bottom: 160, left: 0, right: 0 },
      scrollMargin: { top: 140, bottom: 160, left: 0, right: 0 },
      handleKeyDown: (_view, event) => {
        // Digitou: a barra de cima se recolhe (volta ao mexer o mouse).
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const raiz = raizRef.current
          if (raiz && raiz.dataset.digitando !== 'true') raiz.dataset.digitando = 'true'
          if (raiz?.dataset.anel) delete raiz.dataset.anel
        }
        return false
      },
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
        // R6 (PAR-03, PAR-05): a estrutura não abre sozinha; fica a 1 toque em "Mais ferramentas".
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

  /* ── modos ── */
  const alternarFoco = useCallback(() => {
    setPrevia(false)
    setFoco((f) => !f)
  }, [])
  useEffect(() => {
    if (!editor) return
    editor.setEditable(!previa)
  }, [editor, previa])
  useEffect(() => {
    if (!foco || !editor) return
    // Só o texto: a página de trás não rola e o cursor volta para a vista.
    const html = document.documentElement
    const antes = html.style.overflow
    html.style.overflow = 'hidden'
    requestAnimationFrame(() => editor.chain().focus().scrollIntoView().run())
    return () => { html.style.overflow = antes }
  }, [foco, editor])

  /* ── ações por atalho ── */
  acoesRef.current = {
    link: () => {
      setLinkUrl(editor?.getAttributes('link').href ?? '')
      setPainel('link')
    },
    contar: () => setPainel((p) => (p === 'contagem' ? null : 'contagem')),
    salvar: () => { if (timerRef.current) clearTimeout(timerRef.current); void salvarAgora(editor) },
    foco: alternarFoco,
    cena: () => { editor?.chain().focus().setHorizontalRule().run() },
  }

  /* ── a barra volta quando o mouse se mexe ── */
  useEffect(() => {
    const raiz = raizRef.current
    if (!raiz) return
    const voltar = () => { if (raiz.dataset.digitando) delete raiz.dataset.digitando }
    window.addEventListener('mousemove', voltar, { passive: true })
    return () => window.removeEventListener('mousemove', voltar)
  }, [])

  /* ── não perder nada ao sair ── */
  useEffect(() => {
    function antesDeSair(e: BeforeUnloadEvent) {
      if (['pendente', 'salvando', 'erro', 'sem-conexao', 'local'].includes(estado)) {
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
      const alturaBarra = barraMovelRef.current?.offsetHeight ?? 52
      const limite = window.innerHeight - tecladoOffset - alturaBarra - 8
      if (base > limite) {
        const rolavel = foco ? raizRef.current : null
        if (rolavel) rolavel.scrollBy(0, base - limite)
        else window.scrollBy(0, base - limite)
      }
    }
    manterVisivel()
    editor.on('selectionUpdate', manterVisivel)
    editor.on('update', manterVisivel)
    return () => { editor.off('selectionUpdate', manterVisivel); editor.off('update', manterVisivel) }
  }, [editor, tecladoOffset, foco])

  /* ── Esc: fecha o painel; sem painel, sai do foco ou da prévia ── */
  useEffect(() => {
    // escopado ao container do editor (A11Y-04): não intercepta Esc fora dele
    const raiz = raizRef.current
    if (!raiz) return
    const fechar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (painel) setPainel(null)
      else if (foco) setFoco(false)
      else if (previa) setPrevia(false)
      else return
      editorRef.current?.commands.focus()
    }
    raiz.addEventListener('keydown', fechar)
    return () => raiz.removeEventListener('keydown', fechar)
  }, [painel, foco, previa])

  /* ── aviso some sozinho ── */
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), aviso.desfazer ? 8000 : 5000)
    return () => clearTimeout(t)
  }, [aviso])

  /* ── comandos ── */
  const ed = editor
  const alternarTitulo = (nivel: 2 | 3) => ed?.chain().focus().toggleHeading({ level: nivel }).run()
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
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    dom?.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'center' })
    if (!window.matchMedia(LARGURA_MARGEM).matches) setMostrarEstrutura(false)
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

  const textoDoc = ed?.getText() ?? ''
  const palavras = contarPalavras(textoDoc)
  const selecao = ed && !ed.state.selection.empty
    ? contarPalavras(ed.state.doc.textBetween(ed.state.selection.from, ed.state.selection.to, ' '))
    : 0
  const alinhamento = alinhamentoAtual(ed)
  const noAr = publicacao.state === 'published'

  const textoEstado: Record<Estado, React.ReactNode> = {
    carregando: <>Abrindo…</>,
    salvo: <><CheckCircle size={14} aria-hidden /> <SalvoHa em={salvoEm} /></>,
    pendente: <>Editando…</>,
    salvando: <><CircleNotch size={14} className="animate-spin motion-reduce:animate-none" aria-hidden /> Salvando…</>,
    erro: <><CloudSlash size={14} aria-hidden /> Não salvou; guardado neste aparelho. Tentando de novo…</>,
    'sem-conexao': <><CloudSlash size={14} aria-hidden /> Sem internet. Guardado neste aparelho.</>,
    local: <><CloudSlash size={14} aria-hidden /> Guardado neste aparelho. Dê um título para salvar.</>,
  }

  // Erro de rede: tenta de novo sozinho a cada 10 s.
  useEffect(() => {
    if (estado !== 'erro' && estado !== 'sem-conexao') return
    const t = setTimeout(() => { if (editor) void salvarAgora(editor) }, 10000)
    return () => clearTimeout(t)
  }, [estado, editor, salvarAgora])

  const abrirHistorico = useCallback(() => { setVersoes(listarVersoes(caminho)); setPainel('historico') }, [caminho])
  // Histórico aberto de fora (o "Salvo" da página): o painel entra na tela e recebe o foco.
  const historicoRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (painel !== 'historico' || !historicoRef.current) return
    historicoRef.current.focus({ preventScroll: true })
  }, [painel])
  useEffect(() => {
    if (!controle) return
    controle.current = {
      abrirHistorico,
      salvar: async () => {
        if (timerRef.current) clearTimeout(timerRef.current)
        await salvarAgora(editorRef.current)
      },
    }
    return () => { controle.current = null }
  }, [controle, abrirHistorico, salvarAgora])
  const ALINHAMENTOS: { valor: Alinhamento; rotulo: string }[] = [
    { valor: 'left', rotulo: 'À esquerda' },
    { valor: 'center', rotulo: 'Centralizado' },
    { valor: 'right', rotulo: 'À direita' },
    { valor: 'justify', rotulo: 'Justificado' },
  ]

  /*
   * Barra de ferramentas (UX-01; R6 PAR-03, RESP-02): as mesmas 6 ações + Mais
   * em qualquer largura, alvos de 44px: desfazer · título · negrito ·
   * citação/lista/cena. Refazer, Subtítulo, Link, Prévia e Modo foco ficam
   * em "Mais ferramentas" (e nos atalhos de teclado).
   */
  const menuMais = () => (
    <MenuOpcoes
      rotulo="Mais ferramentas"
      // A11Y-12: Esc ou clique fora devolvem o foco ao gatilho (padrão do Radix). Só quando o
      // item escolhido já levou o foco ao texto ou a um painel, ele fica lá (o editor guarda a seleção).
      aoFechar={(e) => {
        const ativo = document.activeElement
        if (ativo && ativo !== document.body && ativo.closest('.ProseMirror, [role="dialog"], aside')) e.preventDefault()
      }}
      gatilho={
        <Button type="button" variant="segmentado" size="icone" className={classeBotao} aria-label="Mais ferramentas" title="Mais ferramentas" onMouseDown={(e) => e.preventDefault()}>
          <DotsThreeVertical size={20} aria-hidden />
        </Button>
      }
    >
      <ItemMenu onSelect={() => ed?.chain().focus().redo().run()} disabled={!ed?.can().redo()}>
        <ArrowClockwise size={18} aria-hidden /> Refazer
      </ItemMenu>
      <ItemMenu onSelect={() => alternarTitulo(3)}>
        <TextHThree size={18} aria-hidden /> Subtítulo
      </ItemMenu>
      <ItemMenu onSelect={() => acoesRef.current.link()}>
        <LinkSimple size={18} aria-hidden /> Link
      </ItemMenu>
      <ItemMenu onSelect={() => ed?.chain().focus().toggleUnderline().run()}>
        <TextUnderline size={18} aria-hidden /> Sublinhado
      </ItemMenu>
      <ItemMenu onSelect={() => ed?.chain().focus().toggleOrderedList().run()}>
        <ListNumbers size={18} aria-hidden /> Lista numerada
      </ItemMenu>
      <EscolhaMenu rotulo="Alinhamento" valor={alinhamento} opcoes={ALINHAMENTOS} aoEscolher={alinhar} />
      <ItemMenu onSelect={() => ed?.chain().focus().unsetAllMarks().clearNodes().run()}>
        <Eraser size={18} aria-hidden /> Limpar formatação
      </ItemMenu>
      <SeparadorMenu />
      <ItemMenu onSelect={() => inputImagem.current?.click()}>
        <ImageSquare size={18} aria-hidden /> Inserir imagem
      </ItemMenu>
      <ItemMenu onSelect={() => inputAudio.current?.click()}>
        <Waveform size={18} aria-hidden /> Inserir áudio
      </ItemMenu>
      <SeparadorMenu />
      <ItemMenu onSelect={() => setPrevia(true)}>
        <Eye size={18} aria-hidden /> Prévia: como a leitora vê
      </ItemMenu>
      <ItemMenu onSelect={alternarFoco}>
        <CornersOut size={18} aria-hidden /> Modo foco
      </ItemMenu>
      <ItemMenu onSelect={() => setMostrarEstrutura((v) => !v)}>
        <ListDashes size={18} aria-hidden /> {mostrarEstrutura ? 'Esconder estrutura' : 'Mostrar estrutura'}
      </ItemMenu>
      <ItemMenu onSelect={() => setPainel('contagem')}>
        <TextAa size={18} aria-hidden /> Contagem de palavras
      </ItemMenu>
      <ItemMenu onSelect={abrirHistorico}>
        <ClockCounterClockwise size={18} aria-hidden /> Histórico de versões
      </ItemMenu>
    </MenuOpcoes>
  )

  const barra = () => (
    <>
      <Botao rotulo="Desfazer" atalho="Ctrl+Z" onClick={() => ed?.chain().focus().undo().run()} desativado={!ed?.can().undo()}>
        <ArrowCounterClockwise size={18} />
      </Botao>
      <Divisor />
      <Botao rotulo="Título" atalho="Ctrl+Alt+2 ou ## " ativo={ed?.isActive('heading', { level: 2 })} onClick={() => alternarTitulo(2)}>
        <TextHTwo size={18} />
      </Botao>
      <Botao rotulo="Negrito" atalho="Ctrl+B" ativo={ed?.isActive('bold')} onClick={() => ed?.chain().focus().toggleBold().run()}>
        <TextB size={18} weight={ed?.isActive('bold') ? 'bold' : 'regular'} />
      </Botao>
      <Divisor />
      <Botao rotulo="Citação" atalho="Ctrl+Shift+B ou > " ativo={ed?.isActive('blockquote')} onClick={() => ed?.chain().focus().toggleBlockquote().run()}>
        <Quotes size={18} />
      </Botao>
      <Botao rotulo="Lista" atalho="Ctrl+Shift+8 ou - " ativo={ed?.isActive('bulletList')} onClick={() => ed?.chain().focus().toggleBulletList().run()}>
        <ListBullets size={18} />
      </Botao>
      <Botao rotulo="Quebra de cena" atalho="Ctrl+Shift+Enter ou ---" onClick={() => acoesRef.current.cena()}>
        <Minus size={18} />
      </Botao>
      {menuMais()}
    </>
  )

  /* ── canto de estado: palavras · tempo · salvo (curto no celular) ── */
  const estadoCurto: Partial<Record<Estado, React.ReactNode>> = {
    erro: <><CloudSlash size={14} aria-hidden /> No aparelho; tentando de novo</>,
    'sem-conexao': <><CloudSlash size={14} aria-hidden /> Sem internet; no aparelho</>,
    local: <><CloudSlash size={14} aria-hidden /> No aparelho; falta o título</>,
  }
  /*
   * R6 (PAR-03, PAR-04): contagem e "Salvo" são só leitura. Contagem de
   * palavras e Histórico de versões ficam no "Mais ferramentas" (um lugar só).
   */
  const resumo = (curto: boolean) => (
    <>
      <span className="inline-flex items-center whitespace-nowrap px-2" aria-label={`${palavras} palavras, ${minutosDeLeitura(palavras)} minutos de leitura`}>
        {selecao > 0 ? `${selecao.toLocaleString('pt-BR')} de ` : ''}{palavras.toLocaleString('pt-BR')} {palavras === 1 ? 'palavra' : 'palavras'}
        {palavras > 0 && !curto ? ` · ${minutosDeLeitura(palavras)} min` : ''}
      </span>
      <span aria-hidden>·</span>
      <span role="status" aria-live="polite" data-estado={estado} className="inline-flex min-w-0 items-center gap-1 truncate whitespace-nowrap px-2">
        {estado === 'salvo' ? textoEstado.salvo : (curto && estadoCurto[estado]) || textoEstado[estado]}
      </span>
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

  const statusVisivel = !foco && !previa
  /*
   * R6 (PAR-03): a barra de formatação aparece quando a autora entra no
   * texto (toque, clique ou Tab) e fica dali em diante. Ao abrir a página,
   * à vista só o título, o texto e a publicação.
   */
  const barrasVisiveis = statusVisivel && (tocou || Boolean(modoInicial))
  const comTeclado = tecladoOffset >= TECLADO_MIN_PX

  return (
    <div
      ref={raizRef}
      data-slot="editor-docs"
      data-modo={foco ? 'foco' : previa ? 'previa' : 'escrever'}
      onFocusCapture={() => { if (!tocou) setTocou(true) }}
      className={cn(
        'relative flex flex-col',
        foco && cn(styles.foco, 'fixed inset-0 z-[70] block overflow-y-auto overscroll-contain bg-paper px-[var(--gutter)]'),
        !embutido && !foco && 'min-h-svh bg-paper',
      )}
      style={{ ['--editor-topo' as string]: 'var(--editor-topo-pagina, var(--header-h))' }}
    >
      {/* ── cabeçalho (só em tela cheia): voltar · título · salvo · publicar ── */}
      {!embutido && !foco && (
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-ink bg-paper px-2 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] md:px-4">
          <Link
            href="/admin"
            aria-label="Voltar para Textos"
            className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <label htmlFor="titulo-texto" className="sr-only">Título do texto</label>
            <Input
              id="titulo-texto"
              value={titulo}
              onChange={(e) => mudarTitulo(e.target.value)}
              className="truncate md:text-lg"
            />
            <p className="px-3 text-xs text-ink-soft">{noAr ? 'No ar' : publicacao.state === 'scheduled' ? 'Agendado' : 'Rascunho'}</p>
          </div>
          <Button type="button" size="compacto" onClick={publicar} disabled={estado === 'carregando'}>
            <span className="md:hidden">Publicar</span>
            <span className="hidden md:inline">{noAr ? 'Publicar alterações' : 'Publicar'}</span>
          </Button>
        </header>
      )}

      {/* ── barra de cima (desktop): pílula discreta presa no alto ── */}
      {barrasVisiveis && (
        <div className={cn(styles.barraTopo, 'sticky top-[var(--editor-topo)] z-20 mb-4 hidden justify-center bg-paper py-2 md:flex')}>
          <div
            role="toolbar"
            aria-label="Formatação"
            aria-orientation="horizontal"
            onKeyDown={navegarComSetas}
            className="flex items-center gap-0.5 rounded-full border border-ink bg-paper p-1 shadow-float"
          >
            {barra()}
          </div>
        </div>
      )}

      {/* ── prévia: faixa com a volta para a escrita ── */}
      {previa && (
        <div className="sticky top-[calc(var(--editor-topo)+0.5rem)] z-20 mb-8 flex flex-wrap self-center items-center justify-center gap-2 rounded-full border border-ink bg-mist-100 px-4 py-1.5 text-ui text-ink">
          <span>Prévia: como a leitora vê</span>
          {hrefLeitura && (
            <Button asChild variant="secundaria" size="compacto">
              <a href={`/admin/ver-como-leitora?href=${encodeURIComponent(hrefLeitura)}`} target="_blank" rel="noopener">
                Abrir no site <ArrowSquareOut size={16} aria-hidden />
              </a>
            </Button>
          )}
          <Button type="button" variant="secundaria" size="compacto" onClick={() => { setPrevia(false); ed?.commands.focus() }}>
            <PencilSimple size={16} aria-hidden /> Voltar a escrever
          </Button>
        </div>
      )}

      {/* ── modo foco: só a saída, quase invisível ── */}
      {foco && (
        <Button
          type="button"
          variant="secundaria"
          size="icone"
          onClick={() => { setFoco(false); ed?.commands.focus() }}
          className={cn(styles.sairFoco, 'fixed right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))] z-[71] bg-paper')}
          aria-label="Sair do modo foco (Esc)"
          title="Sair do modo foco (Esc)"
        >
          <CornersIn size={18} aria-hidden />
        </Button>
      )}

      {recuperar && !foco && (
        <div className="mx-auto mb-6 flex w-full max-w-[56rem] flex-wrap items-center gap-3 rounded-lg border border-ink bg-mist-100 px-4 py-3 text-ui text-ink">
          <span className="min-w-0 flex-1">Há uma versão de {formatarData(recuperar.em)} guardada neste aparelho que não chegou ao site.</span>
          <Button type="button" size="compacto" onClick={() => { if (ed) { aplicarArquivo(ed, recuperar.raw, true) } setRecuperar(null) }}>
            Recuperar
          </Button>
          <Button variant="secundaria" size="compacto" onClick={() => { apagarRascunhoLocal(caminho); setRecuperar(null) }}>
            Descartar
          </Button>
        </div>
      )}

      <div className="relative">
        {/* ── estrutura: na margem (tela larga) ou folha lateral ── */}
        {mostrarEstrutura && statusVisivel && (
          <nav
            aria-label="Estrutura do texto"
            className="fixed inset-y-3 left-3 z-[75] w-72 max-w-[85vw] overflow-y-auto rounded-lg border border-ink bg-paper p-3 shadow-sheet min-[1400px]:absolute min-[1400px]:inset-y-0 min-[1400px]:left-auto min-[1400px]:right-full min-[1400px]:z-auto min-[1400px]:mr-8 min-[1400px]:w-52 min-[1400px]:overflow-visible min-[1400px]:border-0 min-[1400px]:bg-transparent min-[1400px]:p-0 min-[1400px]:shadow-none"
          >
            <div className="min-[1400px]:sticky min-[1400px]:top-[calc(var(--editor-topo)+4rem)]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-ui font-bold text-ink">Estrutura</h2>
                <Button type="button" variant="segmentado" size="icone" className={classeBotao} aria-label="Fechar estrutura" onClick={() => setMostrarEstrutura(false)}>
                  <X size={16} aria-hidden />
                </Button>
              </div>
              {estrutura.length === 0 ? (
                <p className="text-ui text-ink-soft">Os títulos do texto aparecem aqui. Comece uma linha com ## para criar um.</p>
              ) : (
                <ul className="space-y-0.5">
                  {estrutura.map((item, i) => (
                    <li key={`${item.pos}-${i}`}>
                      <Button
                        type="button"
                        variant="segmentado"
                        size="compacto"
                        onClick={() => irPara(item.pos)}
                        style={{ paddingLeft: `${Math.max(0, item.nivel - 2) * 12 + 12}px` }}
                        className="w-full justify-start truncate border-transparent bg-transparent pr-3 font-normal text-ink-soft hover:bg-mist-100 hover:text-ink"
                      >
                        {item.texto}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </nav>
        )}

        {/* ── a coluna de escrita ── */}
        <div
          id="mesa-do-texto"
          onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setArrastando(true) } }}
          onDragLeave={() => setArrastando(false)}
          className={cn(
            styles.texto,
            previa ? cn(leitura.coluna, leitura.corpo, styles.previa) : styles.coluna,
            arrastando && styles.arrastando,
          )}
          style={comTeclado && !foco ? { paddingBottom: `calc(${tecladoOffset}px + 4rem)` } : undefined}
        >
          {estado === 'carregando' && <p className="text-ui text-ink-soft">Abrindo o texto…</p>}
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* ── barra na seleção (desktop): o essencial ao alcance do mouse ── */}
      {editor && !previa && (
        <BubbleMenu
          editor={editor}
          options={OPCOES_BOLHA}
          shouldShow={mostrarBolha}
          className="z-[80]"
        >
          <div
            role="toolbar"
            aria-label="Seleção"
            onKeyDown={navegarComSetas}
            className="flex items-center gap-0.5 rounded-full border border-ink bg-paper p-1 shadow-sheet"
          >
            <Botao rotulo="Título" ativo={editor.isActive('heading', { level: 2 })} onClick={() => alternarTitulo(2)}>
              <TextHTwo size={18} />
            </Botao>
            <Botao rotulo="Subtítulo" ativo={editor.isActive('heading', { level: 3 })} onClick={() => alternarTitulo(3)}>
              <TextHThree size={18} />
            </Botao>
            <Divisor />
            <Botao rotulo="Negrito" atalho="Ctrl+B" ativo={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
              <TextB size={18} weight={editor.isActive('bold') ? 'bold' : 'regular'} />
            </Botao>
            <Botao rotulo="Sublinhado" atalho="Ctrl+U" ativo={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
              <TextUnderline size={18} />
            </Botao>
            <Botao rotulo="Link" atalho="Ctrl+K" ativo={editor.isActive('link')} onClick={() => acoesRef.current.link()}>
              <LinkSimple size={18} />
            </Botao>
            <Divisor />
            <Botao rotulo="Citação" ativo={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
              <Quotes size={18} />
            </Botao>
          </div>
        </BubbleMenu>
      )}

      {/* ── "+" na linha vazia (desktop): inserir sem saber o markdown ── */}
      {editor && !previa && !foco && <MenuMais editor={editor} imagem={() => inputImagem.current?.click()} />}

      {/* ── canto de estado (desktop): palavras · tempo · salvo ── */}
      {statusVisivel && (
        <div className={cn(styles.status, 'pointer-events-none sticky bottom-4 z-20 mt-3 hidden justify-end md:flex')}>
          {/* HIE-02: o estado é do texto (fica a 12px dele, não no vão entre grupos) e diz o que é. */}
          <p className="pointer-events-auto flex items-center gap-1 rounded-full border border-mist-200 bg-paper px-2 py-1 text-ui text-ink-muted shadow-float" data-slot="estado-editor" role="group" aria-label="Estado do texto">
            {resumo(false)}
          </p>
        </div>
      )}

      {/* ── celular: estado + linha rolável na base (acima do teclado) ── */}
      {statusVisivel && (
        <div
          ref={barraMovelRef}
          className={cn(
            'z-50 mt-3 flex w-full flex-col border-t border-ink bg-paper md:hidden',
            comTeclado ? 'fixed inset-x-0' : 'sticky bottom-0',
          )}
          // Com o teclado aberto, a barra encosta nele (ADM-05).
          style={comTeclado ? { bottom: tecladoOffset } : { paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          {!comTeclado && (
            <p className="flex min-w-0 items-center justify-center gap-1 px-3 py-1 text-ui text-ink-muted" data-slot="estado-editor" role="group" aria-label="Estado do texto">{resumo(true)}</p>
          )}
          {barrasVisiveis && (
            <div
              role="toolbar"
              aria-label="Formatação"
              aria-orientation="horizontal"
              onKeyDown={navegarComSetas}
              className={cn(styles.barraMovel, 'flex items-center justify-between gap-0.5 overflow-x-auto px-2 py-1')}
            >
              {barra()}
            </div>
          )}
        </div>
      )}

      {/* ── histórico de versões: folha à direita ── */}
      {painel === 'historico' && (
        <aside ref={historicoRef} tabIndex={-1} aria-label="Histórico de versões" className="fixed inset-y-3 right-3 z-[80] flex w-80 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-lg border border-ink bg-paper shadow-sheet focus-visible:outline-2 focus-visible:outline-ink">
          <div className="flex items-center justify-between border-b border-mist-200 p-3">
            <h2 className="text-ui font-bold text-ink">Histórico de versões</h2>
            <Button type="button" variant="segmentado" size="icone" className={classeBotao} aria-label="Fechar histórico" onClick={() => setPainel(null)}>
              <X size={16} aria-hidden />
            </Button>
          </div>
          <p className="px-3 pt-3 text-caption text-ink-soft">
            Versões guardadas neste aparelho. Restaurar guarda antes a versão atual, então dá para voltar.
          </p>
          {versoes.length === 0 ? (
            <p className="p-3 text-ui text-ink-soft">Ainda não há versões. Elas aparecem enquanto você escreve.</p>
          ) : (
            <ol className="flex-1 space-y-2 overflow-y-auto p-3">
              {versoes.map((v, i) => (
                <li key={v.id} className="rounded-md border border-mist-200 p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-ui text-ink">{formatarData(v.em)}</span>
                    <span className="text-caption text-ink-soft">{v.palavras} palavras</span>
                  </div>
                  <p className="text-caption text-ink-soft">{i === 0 ? 'Mais recente · ' : ''}{MOTIVO[v.motivo] ?? v.motivo}</p>
                  <p className="mt-1 line-clamp-2 text-caption text-ink-soft">{abrirArquivo(v.raw).corpo.replace(/[#*_>`-]/g, '').trim().slice(0, 140)}</p>
                  <Button type="button" variant="secundaria" size="compacto" onClick={() => restaurar(v)} className="mt-2">
                    Restaurar esta versão
                  </Button>
                </li>
              ))}
            </ol>
          )}
        </aside>
      )}

      {/* ── link ── */}
      {painel === 'link' && (
        <div role="dialog" aria-label="Link" className="fixed left-1/2 top-28 z-[80] w-[min(92vw,420px)] -translate-x-1/2 rounded-lg border border-ink bg-paper p-3 shadow-sheet">
          <form onSubmit={(e) => { e.preventDefault(); aplicarLink() }} className="flex flex-col gap-2">
            <label htmlFor="link-url" className="text-ui text-ink">Endereço do link</label>
            <Input id="link-url" autoFocus value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="exemplo.com.br" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setPainel(null); ed?.commands.focus() } }} />
            <div className="flex flex-wrap justify-end gap-2">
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
        <div role="dialog" aria-label="Contagem de palavras" className="fixed left-1/2 top-28 z-[80] w-[min(92vw,360px)] -translate-x-1/2 rounded-lg border border-ink bg-paper p-4 shadow-sheet">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-ui font-bold text-ink">Contagem de palavras</h2>
            <Button type="button" variant="segmentado" size="icone" className={classeBotao} aria-label="Fechar contagem" onClick={() => setPainel(null)}><X size={16} aria-hidden /></Button>
          </div>
          <dl className="grid grid-cols-2 gap-y-2 text-ui">
            <dt className="text-ink-soft">Palavras</dt><dd className="text-right text-ink">{palavras.toLocaleString('pt-BR')}</dd>
            {selecao > 0 && (<><dt className="text-ink-soft">Na seleção</dt><dd className="text-right text-ink">{selecao.toLocaleString('pt-BR')}</dd></>)}
            <dt className="text-ink-soft">Caracteres</dt><dd className="text-right text-ink">{textoDoc.length.toLocaleString('pt-BR')}</dd>
            <dt className="text-ink-soft">Títulos</dt><dd className="text-right text-ink">{estrutura.length.toLocaleString('pt-BR')}</dd>
            <dt className="text-ink-soft">Tempo de leitura</dt><dd className="text-right text-ink">{minutosDeLeitura(palavras)} min</dd>
          </dl>
        </div>
      )}

      {/* ── avisos (com desfazer) ── */}
      {(aviso || enviando) && (
        <div role="status" aria-live="polite" className="fixed left-1/2 z-[80] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm text-paper shadow-sheet" style={{ bottom: `calc(${tecladoOffset}px + 6rem)` }}>
          <span>{enviando ?? aviso?.texto}</span>
          {aviso?.desfazer && !enviando && (
            <Button type="button" variant="secundaria" size="compacto" onClick={() => { aviso.desfazer?.(); setAviso(null) }}>Desfazer</Button>
          )}
        </div>
      )}

      {/* Seletores de arquivo escondidos, abertos por "Inserir imagem/áudio" do menu (UI-02: SeletorArquivo). */}
      <SeletorArquivo ref={inputImagem} aria-label="Enviar imagem" accept="image/*" hidden onChange={(e) => { if (ed && e.target.files) void enviarArquivos(ed, Array.from(e.target.files)); e.target.value = '' }} />
      <SeletorArquivo ref={inputAudio} aria-label="Enviar áudio" accept="audio/*" hidden onChange={(e) => { if (ed && e.target.files) void enviarArquivos(ed, Array.from(e.target.files)); e.target.value = '' }} />
    </div>
  )
}
