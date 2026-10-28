/**
 * Serialização sem perda (ADM-05).
 *
 * O serializador do Tiptap normaliza espaços: linhas em branco duplas, linha
 * vazia depois do cabeçalho, marcadores de lista etc. Para que abrir e salvar
 * um texto sem mexer nele devolva o arquivo idêntico, cada bloco que a autora
 * não alterou volta com o texto original (`raw`), byte a byte. Só os blocos
 * editados saem na forma do serializador.
 *
 * Como: o corpo original é cortado em blocos pelo lexer do marked (o mesmo
 * que o Tiptap usa); cada bloco ganha sua forma "canônica" (parse + serialize
 * isolados). Ao salvar, o documento do editor também vira uma lista de blocos
 * canônicos, e uma LCS entre as duas listas diz quais blocos ficaram iguais.
 *
 * Sem DOM e sem aliases: roda no navegador e no Node.
 */
import { MarkdownManager } from '@tiptap/markdown'
import type { AnyExtension, JSONContent } from '@tiptap/core'

interface BlocoOriginal {
  /** Texto original do bloco, com as linhas em branco que vinham depois dele. */
  raw: string
  /** Forma canônica de cada nó de topo que o bloco gera. */
  partes: string[]
}

export interface MapaOriginal {
  prefixo: string
  blocos: BlocoOriginal[]
}

export class MarkdownSemPerda {
  readonly md: MarkdownManager

  constructor(extensoes: AnyExtension[]) {
    this.md = new MarkdownManager({ extensions: extensoes })
  }

  parse(corpo: string): JSONContent {
    return this.md.parse(corpo)
  }

  private canon(nos: JSONContent[] | undefined): string[] {
    return (nos ?? []).map((n) => this.md.serialize({ type: 'doc', content: [n] }).replace(/\s+$/, ''))
  }

  mapear(corpo: string): MapaOriginal {
    const tokens = this.md.instance.lexer(corpo) as Array<{ type: string; raw: string }>
    let prefixo = ''
    const blocos: BlocoOriginal[] = []
    for (const t of tokens) {
      if (t.type === 'space') {
        if (blocos.length) blocos[blocos.length - 1].raw += t.raw
        else prefixo += t.raw
        continue
      }
      blocos.push({ raw: t.raw, partes: this.canon(this.md.parse(t.raw).content) })
    }
    // Se o lexer não cobrir o texto inteiro, não há como garantir a ida e volta.
    const soma = prefixo + blocos.map((b) => b.raw).join('')
    if (soma !== corpo) return { prefixo: '', blocos: [] }
    return { prefixo, blocos }
  }

  /** Markdown do documento, reaproveitando o texto original dos blocos intactos. */
  serializar(doc: JSONContent, mapa: MapaOriginal | null): string {
    const novos = this.canon(doc.content)
    if (!mapa || mapa.blocos.length === 0) return novos.join('\n\n') + '\n'

    const antigos: { parte: string; bloco: number; indice: number }[] = []
    mapa.blocos.forEach((b, bi) => b.partes.forEach((p, pi) => antigos.push({ parte: p, bloco: bi, indice: pi })))

    // LCS entre as partes antigas e as novas.
    const n = antigos.length, m = novos.length
    const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i][j] = antigos[i].parte === novos[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    const par = new Int32Array(m).fill(-1)
    for (let i = 0, j = 0; i < n && j < m; ) {
      if (antigos[i].parte === novos[j]) { par[j] = i; i++; j++ }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++
      else j++
    }

    let out = ''
    let primeiro = true
    let ultimoBloco = -2
    for (let j = 0; j < m; ) {
      const i = par[j]
      if (i >= 0 && antigos[i].indice === 0) {
        const b = mapa.blocos[antigos[i].bloco]
        const k = b.partes.length
        let inteiro = true
        for (let x = 0; x < k; x++) if (par[j + x] !== i + x) { inteiro = false; break }
        if (inteiro) {
          // Dois blocos que já eram vizinhos no original mantêm a junção original.
          const vizinho = antigos[i].bloco === ultimoBloco + 1
          if (primeiro) out += mapa.prefixo
          else if (!vizinho && !/\n\n$/.test(out)) out = out.replace(/\n*$/, '\n\n')
          out += b.raw
          ultimoBloco = antigos[i].bloco
          primeiro = false
          j += k
          continue
        }
      }
      // Parágrafo vazio não tem forma em markdown: as linhas em branco já contam.
      if (novos[j] === '') { j++; continue }
      if (primeiro) out += mapa.prefixo
      else if (!/\n\n$/.test(out)) out = out.replace(/\n*$/, '\n\n')
      out += novos[j] + '\n\n'
      ultimoBloco = -2
      primeiro = false
      j++
    }
    return out
  }
}
