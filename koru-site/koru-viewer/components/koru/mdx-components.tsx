import type { MDXComponents } from "mdx/types"
import { Imagem as Image } from "@/components/ui/imagem"
import type { ReactNode } from "react"
import React from "react"

import { GlossarioTermo } from "@/components/lore/glossario-termo"
import { RotuloCapitulo, SubtituloSecao } from "@/components/leitura/rotulo-capitulo"
import leitura from "@/components/leitura/leitura.module.css"
import { extractText } from "@/components/koru/content-utils"

/*
 * Mapa MDX ÚNICO da leitura (R6, TIP-05): livro, contos e bíblia usam o
 * mesmo (`criarMdx()`; `mdxComponents` é a versão sem contador de tabelas).
 * - Tamanho e ritmo vêm da coluna e dos tokens (leitura.module.css): aqui
 *   só a estrutura. Nenhum tamanho arbitrário (TIP-01).
 * - <p> recebe o id estável p-N de lib/mdx-options.ts (retomada, áudio).
 * - h1 e h2 do conteúdo viram o h2 de seção (um único h1 por página, o do
 *   layout); h3 e h4 viram o título interno (SubtituloSecao). Títulos em
 *   CAIXA ALTA no arquivo aparecem em caixa de frase.
 * - Remissões ("→ Ver…") e fonte canônica: degrau do corpo, cor de apoio.
 * - Código em linha e diagramas (```): letra de nota (token, nunca em em).
 *   O diagrama não quebra linha: rola dentro de uma região rotulada.
 * - Tabelas rolam dentro de um contêiner rotulado (role=region, tabindex=0),
 *   nunca a página; cabeçalhos com scope; no celular viram pilha.
 * - <audio> cru é proibido no texto (o áudio é o player do site).
 * - Sem itálico e sem opacidade em lugar algum.
 */

type ComFilhos = { children?: ReactNode }

function elementos(no: ReactNode): React.ReactElement<ComFilhos>[] {
  return React.Children.toArray(no).filter((f): f is React.ReactElement<ComFilhos> => React.isValidElement(f))
}

/**
 * DIAGRAMACAO: nomes das colunas (células da 1ª linha do thead) e o corpo
 * da tabela com cada célula marcada com o nome da sua coluna (data-rotulo).
 * No celular a tabela vira uma pilha de linhas, cada valor com o rótulo
 * da coluna acima: nada de rolagem horizontal.
 */
export function rotularTabela(children: ReactNode): { nomes: string[]; filhos: ReactNode } {
  const grupos = elementos(children)
  const cabecalho = grupos[0] ? elementos(grupos[0].props.children)[0] : undefined
  const nomes = cabecalho ? elementos(cabecalho.props.children).map((c) => extractText(c.props.children).trim()) : []
  if (nomes.length === 0) return { nomes, filhos: children }
  let grupo0 = true
  const filhos = React.Children.map(children, (grupo) => {
    if (!React.isValidElement<ComFilhos>(grupo)) return grupo
    if (grupo0) {
      grupo0 = false
      return grupo
    }
    return React.cloneElement(grupo, {
      children: React.Children.map(grupo.props.children, (linha) => {
        if (!React.isValidElement<ComFilhos>(linha)) return linha
        let i = 0
        return React.cloneElement(linha, {
          children: React.Children.map(linha.props.children, (celula) => {
            if (!React.isValidElement(celula)) return celula
            const rotulo = nomes[i++] ?? ""
            return React.cloneElement(celula as React.ReactElement<{ "data-rotulo"?: string }>, { "data-rotulo": rotulo })
          }),
        })
      }),
    })
  })
  return { nomes, filhos }
}

/**
 * Tabela rolável como landmark region. O rótulo vem dos cabeçalhos; quando
 * duas tabelas da mesma página repetem os cabeçalhos, a segunda ganha
 * " (2)", a terceira " (3)"... (landmark-unique). Crie uma por página.
 */
function criarTabela() {
  const usados = new Map<string, number>()
  return function Tabela({ children }: { children?: ReactNode }) {
    const { nomes, filhos } = rotularTabela(children)
    const visiveis = nomes.filter(Boolean)
    const base = visiveis.length ? `Tabela: ${visiveis.slice(0, 3).join(", ")}` : "Tabela"
    const n = (usados.get(base) ?? 0) + 1
    usados.set(base, n)
    return (
      <div
        role="region"
        aria-label={n > 1 ? `${base} (${n})` : base}
        tabIndex={0}
        data-tabela-empilhavel={nomes.length > 0 ? "" : undefined}
        className="max-w-full overflow-x-auto"
      >
        {/* role explícito: no celular as células viram blocos (CSS), a semântica de tabela fica. */}
        <table role="table" className={visiveis.length >= 3 ? "w-full border-collapse md:min-w-[40rem]" : "w-full border-collapse"}>
          {filhos}
        </table>
      </div>
    )
  }
}

function MDXWrapper({ children }: { children: ReactNode }) {
  return <div className="mdx-article">{children}</div>
}

function resolverHref(href: string | undefined): string {
  let destino = href ?? ""
  if (destino.endsWith(".md") && !destino.startsWith("http")) {
    const arquivo = destino.replace(/\.md$/, "").split("/").pop() ?? ""
    const parte = arquivo.match(/^(parte-\d+)/)
    if (parte) destino = `/biblia/${parte[1]}`
    else if (arquivo === "glossario-de-lugares" || arquivo === "glossario-de-koru") destino = `/biblia/${arquivo}`
  }
  return destino
}

/**
 * Quando o texto não tem # nem ## depois do título (ex.: bíblia parte-03),
 * os ### viram <h2> (seção) e os #### viram <h3>: nada de pular do h1 da
 * página para um h3 (MUN-03, axe heading-order).
 */
export const niveisSubidos: MDXComponents = {
  h3: ({ children }) => <RotuloCapitulo>{children}</RotuloCapitulo>,
  h4: ({ children }) => <SubtituloSecao>{children}</SubtituloSecao>,
}

/** O texto MDX pula de nível (sem # ou ## fora de blocos de código)? */
export function precisaSubirNiveis(conteudo: string): boolean {
  const semCodigo = conteudo.replace(/```[\s\S]*?```/g, "")
  return !/^#{1,2}\s/m.test(semCodigo) && /^#{3}\s/m.test(semCodigo)
}

/**
 * Subtítulo em ### antes do primeiro # ou ## (ex.: glossário de lugares)
 * pularia do h1 da página para um h3: vira linha em negrito (MUN-03).
 */
export function subtitulosSemNivel(conteudo: string): string {
  if (precisaSubirNiveis(conteudo)) return conteudo
  const linhas = conteudo.split(/\r?\n/)
  let emCodigo = false
  for (let i = 0; i < linhas.length; i++) {
    if (linhas[i].trimStart().startsWith("```")) emCodigo = !emCodigo
    if (emCodigo) continue
    if (/^#{1,2}\s/.test(linhas[i])) break
    const m = /^#{3,6}\s+(.+?)\s*#*\s*$/.exec(linhas[i])
    if (m) linhas[i] = `**${m[1]}**`
  }
  return linhas.join("\n")
}

function ehReferencia(children: ReactNode): boolean {
  const primeiro = React.Children.toArray(children)[0]
  const textoInicial =
    typeof primeiro === "string"
      ? primeiro
      : React.isValidElement<{ children?: unknown }>(primeiro) && typeof primeiro.props.children === "string"
        ? primeiro.props.children
        : ""
  return (
    textoInicial.trimStart().startsWith("→") ||
    textoInicial.startsWith("Fonte canônica") ||
    textoInicial.startsWith("Regra de acesso")
  )
}

const base: MDXComponents = {
  wrapper: MDXWrapper,
  GlossarioTermo,
  h1: ({ children }) => <RotuloCapitulo>{children}</RotuloCapitulo>,
  h2: ({ children }) => <RotuloCapitulo>{children}</RotuloCapitulo>,
  h3: ({ children }) => <SubtituloSecao>{children}</SubtituloSecao>,
  h4: ({ children }) => <SubtituloSecao nivel={4}>{children}</SubtituloSecao>,
  p: ({ children, id }: { children?: ReactNode; id?: string }) =>
    ehReferencia(children) ? (
      <p id={id} className={leitura.nota}>
        {children}
      </p>
    ) : (
      <p id={id}>{children}</p>
    ),
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em>{children}</em>,
  blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  ul: ({ children }) => <ul className="list-disc pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  // Quebra de cena: três pontos no eixo da coluna (desenho e ar em leitura.module.css).
  hr: () => <hr aria-hidden="true" />,
  // Código em linha: letra de nota do token (TIP-01: nenhum tamanho fora da escala).
  code: ({ children }) => <code className={leitura.codigo}>{children}</code>,
  // Diagrama em texto: a região rola por dentro (teclado incluso), o desenho não quebra.
  pre: ({ children }) => (
    <div role="region" aria-label="Diagrama" tabIndex={0} data-diagrama="" className={leitura.letraNota}>
      <pre>{children}</pre>
    </div>
  ),
  thead: ({ children }) => <thead role="rowgroup">{children}</thead>,
  tbody: ({ children }) => <tbody role="rowgroup">{children}</tbody>,
  th: ({ children }) =>
    // Canto vazio ganha nome só para leitor de tela: sem cabeçalho vazio
    // (empty-table-header) e a 1ª coluna continua com cabeçalho (td-has-header).
    extractText(children).trim() ? (
      <th scope="col" role="columnheader" className="border-b-2 border-ink px-3 pb-1.5 pt-2 text-left align-bottom font-bold">
        {children}
      </th>
    ) : (
      <th scope="col" role="columnheader" className="border-b-2 border-ink px-3 pb-1.5 pt-2 text-left">
        <span className="sr-only">Aspecto</span>
      </th>
    ),
  td: ({ children, "data-rotulo": rotulo }: { children?: ReactNode; "data-rotulo"?: string }) => (
    // Links sozinhos na célula (ex.: "Parte 01") precisam de alvo ≥ 44px (A11Y-01).
    <td
      role="cell"
      data-rotulo={rotulo || undefined}
      className="border-b border-ink px-3 py-3 align-top [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center"
    >
      {children}
    </td>
  ),
  tr: ({ children }) => <tr role="row" className="transition-colors duration-150 ease-suave hover:bg-mist-50">{children}</tr>,
  a: ({ href, children }) => (
    <a href={resolverHref(href)} className="underline decoration-1 underline-offset-[3px]">
      {children}
    </a>
  ),
  img: ({ src, alt }) =>
    // Imagens do texto: largura da coluna, carregamento sob demanda. Origem
    // livre (o markdown pode apontar para qualquer host): sem otimizador.
    typeof src === "string" && src ? (
      <Image
        src={src}
        alt={alt || ""}
        width={0}
        height={0}
        sizes="(min-width: 768px) 680px, 100vw"
        unoptimized
        className="mb-[var(--leitura-paragrafo)] h-auto w-full rounded-sm"
      />
    ) : null,
  video: (props: React.ComponentProps<"video">) => (
    <video
      src={props.src}
      poster={props.poster}
      controls
      preload="none"
      playsInline
      className="mb-[var(--leitura-paragrafo)] h-auto w-full rounded-sm"
    />
  ),
  audio: () => null,
}

/** Mapa completo para UMA página (o contador de rótulos das tabelas é por página). */
export function criarMdx(): MDXComponents {
  return { ...base, table: criarTabela() }
}

/** Mapa sem estado (stories, testes): tabelas com rótulo, sem contador compartilhado entre páginas. */
export const mdxComponents: MDXComponents = {
  ...base,
  table: (props: { children?: ReactNode }) => criarTabela()(props),
}
