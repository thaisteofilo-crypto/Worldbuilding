"use client"

import * as React from "react"
import { ArrowSquareOutIcon, CopyIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { linkComUtm } from "@/lib/social/utm"
import { cn } from "@/lib/utils"

/*
 * "Levar para o Substack" (R6: FLX-02). O Substack não tem como receber
 * publicações de fora, então o passo é manual e honesto: copiar o texto
 * pronto (título, parágrafos e, no fim, o link para ler no site) e colar no
 * editor do Substack. O link sai marcado com utm_source=substack, e o painel
 * de Leitoras passa a mostrar quem veio de lá. Aparece ao publicar (no
 * mesmo painel do Publicar) e na aba Divulgar do texto.
 * Uma ação só (parcimônia): com o endereço do Substack (o de Conexões,
 * lerLinksCanais().substack, que vence NEXT_PUBLIC_KORU_SUBSTACK_URL),
 * "Copiar texto e abrir o Substack"; sem ele, "Copiar texto para o
 * Substack" e uma frase dizendo que o endereço se informa em Conexões.
 * R6 (FLX-02): o link marcado é o MESMO de Conexões (linkComUtm com
 * utm_content=substack), então as duas portas somam na mesma campanha.
 */

const SUBSTACK_AMBIENTE = process.env.NEXT_PUBLIC_KORU_SUBSTACK_URL?.trim() || null

/** Link da obra marcado para o Substack: o mesmo de Conexões ("contos/amara" → utm_campaign=contos-amara, utm_content=substack). */
export function linkParaSubstack(href: string, slug: string, base?: string): string {
  return linkComUtm(href, slug, { origem: "substack", conteudo: "substack", ...(base ? { base } : {}) })
}

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

function emLinha(s: string): string {
  return escapar(s)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
}

const semMarcas = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^#{1,6}\s+/, "")
    .replace(/^>\s?/, "")

/** Texto pronto para colar: HTML (para o editor do Substack) e texto puro. */
export function textoParaSubstack(titulo: string, corpo: string, link: string): { html: string; texto: string } {
  const blocos = corpo
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b && !/^<!--/.test(b) && !/^!\[/.test(b))
  const html = [
    `<h1>${escapar(titulo)}</h1>`,
    ...blocos.map((b) => {
      const h = b.match(/^(#{1,6})\s+(.*)$/)
      if (h) return `<h${Math.min(h[1].length + 1, 4)}>${emLinha(h[2])}</h${Math.min(h[1].length + 1, 4)}>`
      if (/^([-*_]\s*){3,}$/.test(b)) return "<hr>"
      return `<p>${emLinha(b.replace(/^>\s?/gm, "")).replace(/\n/g, "<br>")}</p>`
    }),
    `<p><a href="${escapar(link)}">Leia no site do Korú</a></p>`,
  ].join("\n")
  const texto = [titulo, ...blocos.map(semMarcas), `Leia no site do Korú: ${link}`].join("\n\n")
  return { html, texto }
}

async function copiar(html: string | null, texto: string): Promise<boolean> {
  try {
    if (html && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([texto], { type: "text/plain" }),
        }),
      ])
    } else {
      await navigator.clipboard.writeText(texto)
    }
    return true
  } catch {
    return false
  }
}

export interface LevarSubstackProps {
  slug: string
  href: string
  titulo: string
  /** Corpo em markdown; função para pegar a versão mais recente do editor. */
  corpo: string | (() => string)
  /** Título do bloco no nível certo da página. */
  nivel?: 2 | 3
  /** Endereço do Substack (Conexões); sem ele, vale NEXT_PUBLIC_KORU_SUBSTACK_URL. */
  endereco?: string | null
  className?: string
}

export function LevarSubstack({ slug, href, titulo, corpo, nivel = 2, endereco, className }: LevarSubstackProps) {
  const Titulo = nivel === 2 ? "h2" : "h3"
  const SUBSTACK = endereco === undefined ? SUBSTACK_AMBIENTE : endereco
  const [copiado, setCopiado] = React.useState(false)

  /* Começa a copiar dentro do próprio toque (o navegador exige), antes de abrir o Substack. */
  function copiarTexto() {
    const link = linkParaSubstack(href, slug)
    const { html, texto } = textoParaSubstack(titulo, typeof corpo === "function" ? corpo() : corpo, link)
    return copiar(html, texto).then((ok) => {
      setCopiado(ok)
      if (ok) toast.sucesso(SUBSTACK ? "Texto copiado. Cole no post novo do Substack." : "Texto copiado. Cole num post novo do Substack.")
      else toast.erro("Não deu para copiar. Tente de novo.")
    })
  }

  return (
    <section aria-labelledby={`substack-${slug}`} data-slot="levar-substack" className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-1">
        <Titulo id={`substack-${slug}`} className="font-serif text-obra font-bold">
          Levar para o Substack
        </Titulo>
        <p className="max-w-[56ch] text-ui">
          O texto vai pronto, com o link para ler no site no fim. Cole num post novo do Substack. Quem chegar por esse link aparece em Leitoras como vindo do Substack.
        </p>
      </div>
      <div>
        {SUBSTACK ? (
          <Button variant="secundaria" asChild>
            <a href={SUBSTACK} target="_blank" rel="noopener noreferrer" onClick={() => void copiarTexto()}>
              <CopyIcon aria-hidden="true" />
              {copiado ? "Copiado · abrir o Substack de novo" : "Copiar texto e abrir o Substack"}
              <ArrowSquareOutIcon aria-hidden="true" />
            </a>
          </Button>
        ) : (
          <Button variant="secundaria" onClick={copiarTexto}>
            <CopyIcon aria-hidden="true" />
            {copiado ? "Texto copiado" : "Copiar texto para o Substack"}
          </Button>
        )}
      </div>
      {!SUBSTACK && (
        <p className="max-w-[56ch] text-ui text-ink-muted">
          {/* Sem link aqui: Conexões já está no menu, à vista (PAR-04: o mesmo destino num lugar só). */}
          Para abrir o Substack daqui, informe o endereço dele em Conexões, no menu.
        </p>
      )}
    </section>
  )
}
