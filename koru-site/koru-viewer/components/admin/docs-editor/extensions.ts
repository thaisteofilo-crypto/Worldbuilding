/**
 * Esquema do editor de textos (ADM-05).
 *
 * Este módulo não usa DOM nem aliases (`@/`), para que o mesmo conjunto de
 * extensões rode no navegador (editor) e no Node (teste de ida e volta do
 * markdown, `scripts/test-ida-e-volta.ts`). Se o editor e o teste usarem
 * esquemas diferentes, o teste deixa de provar alguma coisa.
 */
import { Node, mergeAttributes, type AnyExtension, type JSONContent } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Paragraph from '@tiptap/extension-paragraph'
import Heading from '@tiptap/extension-heading'
import Underline from '@tiptap/extension-underline'
import Image from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableHeader } from '@tiptap/extension-table-header'
import { TableCell } from '@tiptap/extension-table-cell'

export type Alinhamento = 'left' | 'center' | 'right' | 'justify'
const ALINHAMENTOS: Alinhamento[] = ['left', 'center', 'right', 'justify']

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function escAttr(s: string): string {
  return escHtml(s).replace(/"/g, '&quot;')
}

/**
 * Markdown não tem alinhamento. Parágrafos e títulos alinhados viram uma
 * única linha de HTML (`<p align="center">…</p>`), que o MDX do leitor
 * entende; o conteúdo inline vai em HTML simples para não virar asterisco.
 */
function inlineHtml(content: JSONContent[] | undefined): string {
  if (!content) return ''
  return content
    .map((n) => {
      if (n.type === 'hardBreak') return '<br />'
      if (n.type !== 'text') return ''
      let out = escHtml(n.text ?? '')
      for (const mark of n.marks ?? []) {
        if (mark.type === 'bold') out = `<strong>${out}</strong>`
        else if (mark.type === 'italic') out = `<em>${out}</em>`
        else if (mark.type === 'underline') out = `<u>${out}</u>`
        else if (mark.type === 'strike') out = `<s>${out}</s>`
        else if (mark.type === 'code') out = `<code>${out}</code>`
        else if (mark.type === 'link') out = `<a href="${escAttr(String(mark.attrs?.href ?? ''))}">${out}</a>`
      }
      return out
    })
    .join('')
}

const textAlignAttr = {
  textAlign: {
    default: null as Alinhamento | null,
    parseHTML: (el: HTMLElement) => {
      const v = (el.getAttribute('align') || el.style.textAlign || '').toLowerCase()
      return (ALINHAMENTOS as string[]).includes(v) && v !== 'left' ? v : null
    },
    renderHTML: (attrs: Record<string, unknown>) =>
      attrs.textAlign ? { style: `text-align: ${attrs.textAlign}` } : {},
  },
}

type RenderMd = (node: JSONContent, h: unknown, ctx: unknown) => string
const baseParagraphMd = Paragraph.config.renderMarkdown as unknown as RenderMd
const baseHeadingMd = Heading.config.renderMarkdown as unknown as RenderMd

const ParagrafoAlinhavel = Paragraph.extend({
  addAttributes() {
    return { ...this.parent?.(), ...textAlignAttr }
  },
  renderMarkdown(node, h, ctx) {
    const a = node.attrs?.textAlign
    if (a) return `<p align="${a}">${inlineHtml(node.content)}</p>`
    return baseParagraphMd.call(this, node, h, ctx)
  },
})

/*
 * R6 (HIE-01): na página do texto o h1 é o título (o campo no alto). Os
 * títulos do markdown descem um nível no DOM (# → h2, ## → h3…, até h6) e
 * guardam o nível real em data-nivel; o markdown salvo não muda. O
 * parseHTML lê data-nivel primeiro, então copiar e colar dentro do editor
 * não troca o nível.
 */
const TituloAlinhavel = Heading.extend({
  addAttributes() {
    return { ...this.parent?.(), ...textAlignAttr }
  },
  parseHTML() {
    const niveis = this.options.levels as number[]
    return [
      {
        tag: 'h1, h2, h3, h4, h5, h6',
        priority: 60,
        getAttrs: (el: HTMLElement) => {
          const n = Number(el.getAttribute('data-nivel'))
          return niveis.includes(n) ? { level: n } : false
        },
      },
      ...niveis.map((level) => ({ tag: `h${level}`, attrs: { level } })),
    ]
  },
  renderHTML({ node, HTMLAttributes }) {
    const nivel = Number(node.attrs.level ?? 1)
    return [`h${Math.min(6, nivel + 1)}`, mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { 'data-nivel': String(nivel) }), 0]
  },
  renderMarkdown(node, h, ctx) {
    const a = node.attrs?.textAlign
    const level = Number(node.attrs?.level ?? 1)
    if (a) return `<h${level} align="${a}">${inlineHtml(node.content)}</h${level}>`
    return baseHeadingMd.call(this, node, h, ctx)
  },
})

/** Sublinhado sai como `<u>`, que o leitor (MDX) mostra; `++x++` ainda é lido. */
const Sublinhado = Underline.extend({
  renderMarkdown(node, h) {
    const helpers = h as { renderChildren: (n: unknown) => string }
    return `<u>${helpers.renderChildren(node)}</u>`
  },
})

/** Áudio dentro do texto: uma linha `<audio src="…" controls></audio>`. */
const Audio = Node.create({
  name: 'audio',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: null } }
  },
  parseHTML() {
    return [{ tag: 'audio[src]' }, { tag: 'audio', getAttrs: (el) => ({ src: (el as HTMLElement).querySelector('source')?.getAttribute('src') ?? null }) }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['audio', mergeAttributes(HTMLAttributes, { controls: 'true', preload: 'none' })]
  },
  renderMarkdown(node: JSONContent) {
    return `<audio src="${escAttr(String(node.attrs?.src ?? ''))}" controls></audio>`
  },
  // `<audio …></audio>` numa linha só não é bloco HTML para o CommonMark;
  // este tokenizer o reconhece como bloco (no navegador e no Node).
  parseMarkdown(token, helpers) {
    return helpers.createNode('audio', { src: (token as { src?: string }).src ?? null })
  },
  markdownTokenizer: {
    name: 'audio',
    level: 'block',
    start(src: string) {
      const i = src.search(/^<audio\b/m)
      return i
    },
    tokenize(src: string) {
      const m = /^<audio\b[^>]*?\ssrc="([^"]*)"[^>]*>\s*(?:<source[^>]*>\s*)*<\/audio>[ \t]*(?:\n|$)/.exec(src)
      if (!m) return undefined
      return { type: 'audio', raw: m[0], src: m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&') }
    },
  },
})

export function criarExtensoes(): AnyExtension[] {
  return [
    StarterKit.configure({
      paragraph: false,
      heading: false,
      underline: false,
      link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
    }),
    ParagrafoAlinhavel,
    TituloAlinhavel.configure({ levels: [1, 2, 3, 4, 5, 6] }),
    Sublinhado,
    Image.configure({ inline: false, allowBase64: false }),
    Audio,
    Table.configure({ resizable: false }),
    TableRow,
    TableHeader,
    TableCell,
  ]
}
