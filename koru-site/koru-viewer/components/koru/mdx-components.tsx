import type { MDXComponents } from "mdx/types"
import { Imagem as Image } from "@/components/ui/imagem"
import type { ReactNode } from "react"
import React from "react"

import { GlossarioTermo } from "@/components/lore/glossario-termo"
import { RotuloCapitulo } from "@/components/leitura/rotulo-capitulo"
import { extractText, slugify } from "@/components/koru/content-utils"

/*
 * Componentes MDX da leitura (P2), na identidade switch-lit.
 * - O tamanho da letra vem da coluna (LeituraShell): aqui só ritmo e forma.
 * - <p> recebe o id estável p-N de lib/mdx-options.ts (retomada, áudio).
 * - h1 do conteúdo vira rótulo de seção (um único h1 por página, o do
 *   layout); h2 é o rótulo de capítulo/seção em caixa alta sublinhada.
 * - Tabelas rolam dentro de um contêiner rotulado (role=region, tabindex=0),
 *   nunca a página; cabeçalhos com scope.
 * - <audio> cru é proibido no texto (o áudio é o player do site).
 * - Sem itálico e sem opacidade em lugar algum.
 */

function headingId(children: ReactNode): string | undefined {
  const slug = slugify(extractText(children))
  return slug || undefined
}

function textoDoCabecalho(children: ReactNode): string {
  const nomes: string[] = []
  const visitar = (no: ReactNode) => {
    React.Children.forEach(no, (filho) => {
      if (!React.isValidElement<{ children?: ReactNode }>(filho)) return
      const tipo = typeof filho.type === "string" ? filho.type : ""
      if (tipo === "th") {
        const t = extractText(filho.props.children).trim()
        if (t) nomes.push(t)
        return
      }
      visitar(filho.props.children)
    })
  }
  visitar(children)
  return nomes.slice(0, 3).join(", ")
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

const classeH3 =
  "mb-6 mt-36 font-sans text-ui font-bold uppercase tracking-[0.06em] lg:text-[1.125rem] lg:leading-6"
const classeH4 = "mb-3 mt-12 font-sans text-ui font-bold"

/**
 * Quando o texto não tem # nem ## depois do título (ex.: bíblia parte-03),
 * os ### viram <h2> e os #### viram <h3>, com a mesma aparência: nada de
 * pular do h1 da página para um h3 (MUN-03, axe heading-order).
 */
export const niveisSubidos: MDXComponents = {
  h3: ({ children }) => (
    <h2 id={headingId(children)} className={classeH3}>
      {children}
    </h2>
  ),
  h4: ({ children }) => (
    <h3 id={headingId(children)} className={classeH4}>
      {children}
    </h3>
  ),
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

export const mdxComponents: MDXComponents = {
  wrapper: MDXWrapper,
  GlossarioTermo,
  h1: ({ children }) => <RotuloCapitulo>{children}</RotuloCapitulo>,
  h2: ({ children }) => <RotuloCapitulo>{children}</RotuloCapitulo>,
  h3: ({ children }) => (
    <h3
      id={headingId(children)}
      className="mb-6 mt-20 font-sans text-ui font-bold uppercase tracking-[0.06em] lg:text-[1.125rem] lg:leading-6"
    >
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 id={headingId(children)} className="mb-3 mt-12 font-sans text-ui font-bold">
      {children}
    </h4>
  ),
  p: ({ children, id }: { children?: ReactNode; id?: string }) => {
    const primeiro = React.Children.toArray(children)[0]
    const textoInicial =
      typeof primeiro === "string"
        ? primeiro
        : React.isValidElement<{ children?: unknown }>(primeiro) && typeof primeiro.props.children === "string"
          ? primeiro.props.children
          : ""
    const referencia =
      textoInicial.trimStart().startsWith("→") ||
      textoInicial.startsWith("Fonte canônica") ||
      textoInicial.startsWith("Regra de acesso")
    if (referencia) {
      return (
        <p id={id} className="mb-[1lh] font-sans text-caption tracking-[0.04em]">
          {children}
        </p>
      )
    }
    return (
      <p id={id} className="mb-[1lh]">
        {children}
      </p>
    )
  },
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em>{children}</em>,
  blockquote: ({ children }) => <blockquote className="my-[2lh] border-l border-ink pl-5">{children}</blockquote>,
  ul: ({ children }) => <ul className="mb-[1lh] list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="mb-[1lh] list-decimal space-y-1 pl-6">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  hr: () => <hr aria-hidden="true" className="mx-auto my-[2lh] w-12 border-0 border-t border-ink" />,
  code: ({ children }) => <code className="rounded-sm bg-mist-100 px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>,
  pre: ({ children }) => (
    <pre
      tabIndex={0}
      className="my-[1lh] overflow-x-auto rounded-sm border border-mist-200 bg-mist-100 p-4 font-mono text-[0.85em]"
    >
      {children}
    </pre>
  ),
  table: ({ children }) => {
    const cabecalho = textoDoCabecalho(children)
    return (
      <div
        role="region"
        aria-label={cabecalho ? `Tabela: ${cabecalho}` : "Tabela"}
        tabIndex={0}
        className="my-[1.5lh] overflow-x-auto"
      >
        <table className="w-full border-collapse font-sans text-ui">{children}</table>
      </div>
    )
  },
  thead: ({ children }) => <thead>{children}</thead>,
  th: ({ children }) =>
    // Cabeçalho vazio (canto da tabela) vira célula comum: axe empty-table-header (MUN-03).
    extractText(children).trim() ? (
      <th scope="col" className="border-b-2 border-ink px-3 pb-1.5 pt-2 text-left align-bottom font-bold tracking-[0.04em]">
        {children}
      </th>
    ) : (
      <td className="border-b-2 border-ink px-3 pb-1.5 pt-2" />
    ),
  td: ({ children }) => (
    // Links sozinhos na célula (ex.: "Parte 01") precisam de alvo ≥ 44px (A11Y-01).
    <td className="border-b border-ink px-3 py-3 align-top leading-[1.45] [&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center">
      {children}
    </td>
  ),
  tr: ({ children }) => <tr className="transition-colors duration-150 ease-[ease] hover:bg-mist-50">{children}</tr>,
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
        className="my-[1lh] h-auto w-full rounded-sm"
      />
    ) : null,
  video: (props: React.ComponentProps<"video">) => (
    <video
      src={props.src}
      poster={props.poster}
      controls
      preload="none"
      playsInline
      className="my-[1lh] h-auto w-full rounded-sm"
    />
  ),
  audio: () => null,
}
