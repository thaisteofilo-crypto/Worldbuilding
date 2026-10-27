/*
 * STUB P0 → dono na onda 1: P3.
 * Assinatura final congelada: plugin remark `glossaryRemark(opcoes?)`,
 * ligado pela P2 em lib/mdx-options.ts. A P3 marca só a primeira ocorrência
 * de cada termo por texto, transformando-a em <GlossarioTermo termo="...">.
 * Retorno neutro: não altera a árvore.
 */

export interface GlossaryRemarkOptions {
  /** Marca só a primeira ocorrência de cada termo (padrão true). */
  primeiraOcorrencia?: boolean
}

type Transformer = (tree: unknown) => void

export function glossaryRemark(opcoes: GlossaryRemarkOptions = {}): Transformer {
  void opcoes
  return () => {}
}
