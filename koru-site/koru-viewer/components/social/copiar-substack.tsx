"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { enderecoCurto } from "@/components/social/peca-instagram"
import { linkComUtm } from "@/lib/social/utm"

/*
 * "Copiar para o Substack" (R6, ADM-14, FLX-02). 1 toque copia o texto
 * limpo da obra (HTML para colar com formatação no editor do Substack, e
 * texto puro como reserva) com o link marcado no fim
 * (utm_source=substack&utm_medium=newsletter). Não publica nada sozinho:
 * o Substack não aceita publicação automática de fora.
 * Recebe o texto já limpo do servidor (lib/social/substack.ts).
 */

export interface CopiarSubstackProps {
  /** Chave da obra no catálogo ("contos/amara"). */
  chave: string
  /** Rota pública ("/contos/amara"). */
  href: string
  titulo: string
  subtitulo?: string | null
  html: string
  texto: string
  /** Base do site para o link (teste/story); padrão: NEXT_PUBLIC_SITE_URL ou a origem atual. */
  base?: string
}

export function CopiarSubstack({ chave, href, titulo, subtitulo, html, texto, base }: CopiarSubstackProps) {
  const [copiado, setCopiado] = React.useState<"texto" | "link" | null>(null)
  const [link, setLink] = React.useState(() =>
    linkComUtm(href, chave, { origem: "substack", conteudo: "substack", ...(base ? { base } : {}) })
  )
  // a origem real do site só existe no navegador
  React.useEffect(() => {
    setLink(linkComUtm(href, chave, { origem: "substack", conteudo: "substack", ...(base ? { base } : {}) }))
  }, [href, chave, base])

  React.useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(null), 2500)
    return () => clearTimeout(t)
  }, [copiado])

  const fecho = `Leia ${titulo} no site do Korú`

  async function copiarTexto() {
    const htmlFinal = `${html}\n<hr>\n<p><a href="${link}">${fecho}</a></p>`
    const textoFinal = `${texto}\n\n* * *\n\n${fecho}: ${link}`
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([htmlFinal], { type: "text/html" }),
            "text/plain": new Blob([textoFinal], { type: "text/plain" }),
          }),
        ])
      } else {
        await navigator.clipboard.writeText(textoFinal)
      }
      setCopiado("texto")
      toast.sucesso("Texto copiado. No Substack, cole no corpo de um post novo.")
    } catch {
      toast.erro("Não deu para copiar. Tente de novo.")
    }
  }

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopiado("link")
      toast.sucesso("Link copiado.")
    } catch {
      toast.erro("Não deu para copiar. Tente de novo.")
    }
  }

  return (
    <div data-slot="copiar-substack" className="flex flex-col gap-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <Button variant="secundaria" onClick={copiarTexto} aria-describedby="substack-dica">
          {copiado === "texto" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          {copiado === "texto" ? "Texto copiado" : "Copiar para o Substack"}
        </Button>
        <Button variant="secundaria" size="compacto" onClick={copiarLink}>
          {copiado === "link" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          {copiado === "link" ? "Link copiado" : "Copiar só o link"}
        </Button>
      </div>
      <p id="substack-dica" className="max-w-[60ch] text-ui text-ink-muted">
        Copia o texto inteiro, sem a marcação do site, com o link no fim. No Substack: título “{titulo}”
        {subtitulo ? `, subtítulo “${subtitulo}”` : ""}; cole o resto no corpo do post.
      </p>
      <p suppressHydrationWarning className="max-w-[60ch] break-words text-ui text-ink-muted">
        O link do fim leva a {enderecoCurto(link)}, com uma etiqueta invisível para a leitora que diz “veio do Substack”:
        é ela que faz a visita aparecer em Leitoras.
      </p>
    </div>
  )
}
