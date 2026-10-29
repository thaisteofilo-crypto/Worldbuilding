/*
 * Peças do MDX da bíblia (P3, MUN-03). Somadas ao mapa da leitura (P2):
 * - tabelas dentro de um contêiner rolável rotulado (role=region, aria-label único,
 *   tabindex=0): quem rola é a tabela, nunca a página;
 * - cabeçalho com <th scope="col">, fio de 2px; linhas com fio de 1px e
 *   hover #F0F3EE (05 §9.5);
 * - <GlossarioTermo> para o plugin do glossário.
 */

import * as React from "react"
import type { MDXComponents } from "mdx/types"

import { GlossarioTermo } from "@/components/lore/glossario-termo"
import { rotularTabela } from "@/components/koru/mdx-components"

function texto(no: React.ReactNode): string {
  if (no == null || typeof no === "boolean") return ""
  if (typeof no === "string" || typeof no === "number") return String(no)
  if (Array.isArray(no)) return no.map(texto).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(no)) return texto(no.props.children)
  return ""
}

/** Textos das células do cabeçalho (primeira linha do <thead>). */
function cabecalhos(children: React.ReactNode): string[] {
  const nomes: string[] = []
  React.Children.forEach(children, (secao) => {
    if (nomes.length || !React.isValidElement<{ children?: React.ReactNode }>(secao)) return
    React.Children.forEach(secao.props.children, (linha) => {
      if (nomes.length || !React.isValidElement<{ children?: React.ReactNode }>(linha)) return
      React.Children.forEach(linha.props.children, (cel) => {
        const t = texto(cel).trim()
        if (t) nomes.push(t)
      })
    })
  })
  return nomes
}

/**
 * Tabela rolável como landmark region (MUN-03). O rótulo vem dos
 * cabeçalhos; quando duas tabelas da mesma página repetem os cabeçalhos,
 * a segunda ganha " (2)", a terceira " (3)"... (landmark-unique).
 */
function criarTabela() {
  const usados = new Map<string, number>()
  return function Tabela({ children }: { children?: React.ReactNode }) {
    const nomes = cabecalhos(children)
    const base = nomes.length ? `Tabela: ${nomes.join(", ")}` : "Tabela"
    const n = (usados.get(base) ?? 0) + 1
    usados.set(base, n)
    const rotulo = n > 1 ? `${base} (${n})` : base
    const larga = nomes.length >= 3
    // DIAGRAMACAO: no celular (< 48rem) a tabela vira pilha de linhas rotuladas
    // (leitura.module.css); a largura mínima só vale do tablet para cima.
    const { filhos } = rotularTabela(children)
    return (
      <div
        role="region"
        aria-label={rotulo}
        tabIndex={0}
        data-tabela-biblia=""
        data-tabela-empilhavel=""
        className="my-[1.5lh] max-w-full overflow-x-auto overscroll-x-contain"
      >
        <table role="table" className={larga ? "w-full border-collapse md:min-w-[40rem]" : "w-full border-collapse"}>
          {filhos}
        </table>
      </div>
    )
  }
}

/** Componentes da bíblia; crie um por página renderizada (contador de rótulos). */
export function criarBibliaMdx(): MDXComponents {
  return { ...bibliaBase, table: criarTabela() }
}

const bibliaBase: MDXComponents = {
  thead: ({ children }) => <thead role="rowgroup" className="border-b-2 border-ink">{children}</thead>,
  tbody: ({ children }) => <tbody role="rowgroup">{children}</tbody>,
  tr: ({ children }) => <tr role="row" className="border-b border-ink transition-colors duration-150 hover:bg-mist-50">{children}</tr>,
  th: ({ children }) =>
    // Canto vazio ganha nome só para leitor de tela: sem cabeçalho vazio
    // (empty-table-header, MUN-03) e a 1ª coluna continua com cabeçalho (td-has-header, A11Y-10).
    texto(children).trim() ? (
      <th scope="col" role="columnheader" className="px-3 pb-1.5 pt-0 text-left align-bottom font-bold">
        {children}
      </th>
    ) : (
      <th scope="col" role="columnheader" className="px-3 pb-1.5 pt-0 text-left">
        <span className="sr-only">Aspecto</span>
      </th>
    ),
  // Links sozinhos na célula (ex.: "Parte 01") com alvo ≥ 44px (A11Y-01).
  td: ({ children, "data-rotulo": rotulo }: { children?: React.ReactNode; "data-rotulo"?: string }) => (
    <td role="cell" data-rotulo={rotulo || undefined} className="px-3 py-3.5 align-top [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center">{children}</td>
  ),
  GlossarioTermo,
}
