/*
 * Peças do MDX da bíblia (P3, MUN-03). Somadas ao mapa da leitura (P2):
 * - tabelas dentro de um contêiner rolável rotulado (role=region, aria-label,
 *   tabindex=0): quem rola é a tabela, nunca a página;
 * - cabeçalho com <th scope="col">, fio de 2px; linhas com fio de 1px e
 *   hover #F0F3EE (05 §9.5);
 * - <GlossarioTermo> para o plugin do glossário.
 */

import * as React from "react"
import type { MDXComponents } from "mdx/types"

import { GlossarioTermo } from "@/components/lore/glossario-termo"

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

function Tabela({ children }: { children?: React.ReactNode }) {
  const nomes = cabecalhos(children)
  const rotulo = nomes.length ? `Tabela: ${nomes.join(", ")}` : "Tabela"
  const larga = nomes.length >= 3
  return (
    // role=group (não landmark): tabelas com o mesmo cabeçalho repetem o
    // rótulo sem violar landmark-unique (MUN-03).
    <div
      role="group"
      aria-label={rotulo}
      tabIndex={0}
      data-tabela-biblia=""
      className="my-8 max-w-full overflow-x-auto overscroll-x-contain"
    >
      <table className={larga ? "w-full min-w-[40rem] border-collapse" : "w-full border-collapse"}>{children}</table>
    </div>
  )
}

export const bibliaMdx: MDXComponents = {
  table: Tabela,
  thead: ({ children }) => <thead className="border-b-2 border-ink">{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="border-b border-ink transition-colors duration-150 hover:bg-mist-50">{children}</tr>,
  th: ({ children }) =>
    // Canto vazio da tabela vira <td>: axe empty-table-header (MUN-03).
    texto(children).trim() ? (
      <th scope="col" className="px-3 pb-1.5 pt-0 text-left align-bottom font-sans text-ui font-bold tracking-[0.06em]">
        {children}
      </th>
    ) : (
      <td className="px-3 pb-1.5 pt-0" />
    ),
  // Links sozinhos na célula (ex.: "Parte 01") com alvo ≥ 44px (A11Y-01).
  td: ({ children }) => (
    <td className="px-3 py-3.5 align-top font-sans text-ui [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center">{children}</td>
  ),
  GlossarioTermo,
}
