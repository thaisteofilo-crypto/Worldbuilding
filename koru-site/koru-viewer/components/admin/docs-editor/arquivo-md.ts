/**
 * Ida e volta do arquivo markdown de `content/` sem perda (ADM-05).
 *
 * O editor só enxerga o corpo do texto. Tudo o que não é corpo (BOM, quebra
 * de linha do Windows, cabeçalho `---`, linha final) fica guardado aqui e
 * volta igual na hora de salvar. Sem DOM e sem aliases: roda no Node também.
 */

export interface ArquivoMd {
  bom: boolean
  eol: '\n' | '\r\n'
  /** Cabeçalho completo, com os `---`, já em LF. Vazio quando não existe. */
  cabecalho: string
  /** Corpo em LF, exatamente como o editor recebe. */
  corpo: string
}

const CABECALHO = /^---\n[\s\S]*?\n---\n/

export function abrirArquivo(raw: string): ArquivoMd {
  const bom = raw.charCodeAt(0) === 0xfeff
  let s = bom ? raw.slice(1) : raw
  const eol: ArquivoMd['eol'] = s.includes('\r\n') ? '\r\n' : '\n'
  s = s.replace(/\r\n/g, '\n')
  const m = s.match(CABECALHO)
  const cabecalho = m ? m[0] : ''
  return { bom, eol, cabecalho, corpo: m ? s.slice(m[0].length) : s }
}

export function fecharArquivo(arq: ArquivoMd, corpo: string, cabecalho = arq.cabecalho): string {
  let s = cabecalho + corpo
  if (arq.eol === '\r\n') s = s.replace(/\n/g, '\r\n')
  return (arq.bom ? '﻿' : '') + s
}

/**
 * O serializador do Tiptap não sabe se o corpo original terminava com quebra
 * de linha. Restaura o final do original quando o resto bate.
 */
export function ajustarFinal(original: string, novo: string): string {
  const fimOriginal = original.match(/\s*$/)?.[0] ?? ''
  return novo.replace(/\s*$/, '') + fimOriginal
}

/** Título: `title:` do cabeçalho; sem cabeçalho, o primeiro `# `. */
export function lerTitulo(arq: ArquivoMd): string | null {
  const m = arq.cabecalho.match(/^title:\s*(.*)$/m)
  if (m) return m[1].trim().replace(/^["']|["']$/g, '')
  return null
}

export function trocarTitulo(arq: ArquivoMd, titulo: string): string {
  const linha = `title: ${JSON.stringify(titulo)}`
  if (!arq.cabecalho) return `---\n${linha}\n---\n`
  if (/^title:.*$/m.test(arq.cabecalho)) return arq.cabecalho.replace(/^title:.*$/m, linha)
  return arq.cabecalho.replace(/^---\n/, `---\n${linha}\n`)
}

export function contarPalavras(texto: string): number {
  const m = texto.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)
  return m ? m.length : 0
}

/** 200 palavras por minuto, leitura literária. */
export function minutosDeLeitura(palavras: number): number {
  return Math.max(1, Math.round(palavras / 200))
}
