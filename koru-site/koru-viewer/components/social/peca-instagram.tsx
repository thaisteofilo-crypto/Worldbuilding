"use client"

import * as React from "react"
import Image from "next/image"
import {
  CheckIcon,
  DownloadSimpleIcon,
  LinkSimpleIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { toast } from "@/components/ui/toast"
import {
  caminhoImagem,
  FORMATOS,
  nomeArquivo,
  ORDEM_FORMATOS,
} from "@/lib/social/peca"
import { linkComUtm, NOME_REDE, type RedeSocial } from "@/lib/social/utm"
import { cn } from "@/lib/utils"

/*
 * Peça de uma obra, já gerada, na própria tela (R6, ADM-14, tarefa A3).
 * Escolher a obra já gera a peça (a imagem sai da rota /og, pronta): falta
 * só 1 toque em "Baixar imagem e copiar legenda" (a ação primária): a
 * legenda (frase + título + link marcado) vai para a área de transferência
 * e a imagem do post é baixada. O Instagram não aceita colar imagem e
 * legenda juntas: no app, a autora escolhe a imagem na galeria e cola SÓ a
 * legenda (o aviso diz isso).
 * A rede escolhida marca o link (utm_source); o padrão é o Instagram.
 * O endereço aparece curto, com a etiqueta explicada na mesma linha, e os
 * 3 tamanhos dizem para que servem (HEU-14).
 * Respiro (HIE-02): prévia × ações a 16px; dentro das ações, 8px (razão 2).
 * Nada é postado sozinho: a postagem é feita pela autora no app.
 */

const REDES = [
  { value: "instagram", label: "Instagram" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "threads", label: "Threads" },
  // "X (Twitter)": nome reconhecível e alvo ≥ 44px de largura (RESP-02)
  { value: "x", label: "X (Twitter)" },
] as const satisfies readonly { value: RedeSocial; label: string }[]

export interface PecaInstagramProps {
  chave: string
  href: string
  titulo: string
  /** Frase padrão da peça (primeira frase do texto). */
  frase: string | null
  /** Texto alternativo sugerido. */
  alt: string
  /** Base do site para o link (story); padrão: NEXT_PUBLIC_SITE_URL ou a origem atual. */
  base?: string
  /** Prévia no lugar da rota /og (Storybook, onde a rota não existe). */
  previa?: string
}

/** "koru.site/contos/amara": o endereço sem a etiqueta, para ler na tela. */
export function enderecoCurto(link: string): string {
  try {
    const u = new URL(link)
    return `${u.host}${u.pathname === "/" ? "" : u.pathname}`
  } catch {
    return link
  }
}

async function baixarBlob(url: string): Promise<Blob> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(String(r.status))
  return r.blob()
}

function salvar(blob: Blob, nome: string) {
  const a = document.createElement("a")
  const href = URL.createObjectURL(blob)
  a.href = href
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}

export function PecaInstagram({
  chave,
  href,
  titulo,
  frase,
  alt,
  base,
  previa,
}: PecaInstagramProps) {
  const [rede, setRede] = React.useState<RedeSocial>("instagram")
  const [copiado, setCopiado] = React.useState<"peca" | "link" | null>(null)
  const [estado, setEstado] = React.useState<"carregando" | "pronta" | "erro">(
    "carregando"
  )

  React.useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(null), 2500)
    return () => clearTimeout(t)
  }, [copiado])

  const link = linkComUtm(href, chave, {
    origem: rede,
    conteudo: "post",
    ...(base ? { base } : {}),
  })
  const legenda = [
    frase,
    `${titulo}. Leia no site do Korú${rede === "instagram" ? " (link na bio)" : ""}:`,
    link,
  ]
    .filter(Boolean)
    .join("\n\n")
  const urlFeed = caminhoImagem(chave, "feed")

  /* Legenda primeiro (ainda dentro do toque, que o navegador exige para copiar), imagem depois. */
  async function baixarECopiar() {
    let legendaOk = false
    try {
      await navigator.clipboard.writeText(legenda)
      legendaOk = true
    } catch {
      /* segue: a imagem ainda baixa e o aviso diz o que faltou */
    }
    try {
      salvar(await baixarBlob(urlFeed), nomeArquivo(chave, "feed"))
      setCopiado("peca")
      toast.sucesso(
        legendaOk
          ? "Imagem baixada e legenda copiada. No Instagram, escolha a imagem na galeria e cole só a legenda."
          : "Imagem baixada. A legenda não foi copiada: abra “Link para outra rede, legenda…” e copie de lá."
      )
    } catch {
      toast.erro(
        legendaOk
          ? "Legenda copiada, mas a imagem não baixou. Tente de novo."
          : "Não deu para baixar nem copiar. Tente de novo."
      )
    }
  }

  async function baixarTres() {
    try {
      for (const f of ORDEM_FORMATOS) {
        salvar(await baixarBlob(caminhoImagem(chave, f)), nomeArquivo(chave, f))
        await new Promise((r) => setTimeout(r, 250))
      }
      toast.sucesso(
        "Três imagens baixadas: post do feed, story e prévia de link."
      )
    } catch {
      toast.erro("Não deu para baixar. Tente de novo.")
    }
  }

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopiado("link")
      toast.sucesso(`Link para ${NOME_REDE[rede]} copiado, com a etiqueta.`)
    } catch {
      toast.erro("Não deu para copiar. Copie o link da legenda, logo abaixo.")
    }
  }

  const { largura, altura } = FORMATOS.feed
  return (
    <div
      data-slot="peca-instagram"
      className="grid gap-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-8"
    >
      {/* Ações antes da prévia no DOM: a primária vem primeiro na leitura (no celular, acima da imagem); no computador a prévia fica à esquerda sem inverter a ordem (HIE-01). */}
      <div
        role="group"
        aria-label="Ações da peça"
        className="flex min-w-0 flex-col gap-2 sm:col-start-2 sm:row-start-1"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <Button onClick={baixarECopiar}>
            {copiado === "peca" ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <DownloadSimpleIcon aria-hidden="true" />
            )}
            {copiado === "peca"
              ? "Imagem baixada, legenda copiada"
              : "Baixar imagem e copiar legenda"}
          </Button>
          <Button
            variant="secundaria"
            onClick={baixarTres}
            aria-describedby="peca-tamanhos"
          >
            <DownloadSimpleIcon aria-hidden="true" />
            Baixar os 3 tamanhos
          </Button>
        </div>
        <p id="peca-tamanhos" className="max-w-[60ch] text-ui text-ink-muted">
          Os 3 tamanhos: post do feed, story (tela cheia, em pé) e prévia de
          link (a imagem que aparece quando o link é colado numa conversa).
        </p>

        {/* Link para outra rede, legenda e texto alternativo: apoio, fechado (≤ 12 interativos na tela, PAR-03). */}
        <details className="text-ui">
          <summary className="inline-flex min-h-12 cursor-pointer items-center underline underline-offset-4">
            Link para outra rede, legenda e texto alternativo
          </summary>
          <div className="flex flex-col gap-2 pt-1 pb-3">
            <Segmented
              label="Rede do link"
              mostrarRotulo
              options={REDES}
              value={rede}
              onValueChange={setRede}
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="secundaria" size="compacto" onClick={copiarLink}>
                {copiado === "link" ? (
                  <CheckIcon aria-hidden="true" />
                ) : (
                  <LinkSimpleIcon aria-hidden="true" />
                )}
                {copiado === "link"
                  ? "Link copiado"
                  : `Copiar link para ${NOME_REDE[rede]}`}
              </Button>
            </div>
            <p
              suppressHydrationWarning
              className="max-w-[60ch] text-ui break-words text-ink-muted"
            >
              {enderecoCurto(link)}, com uma etiqueta invisível para a leitora
              que diz “veio do {NOME_REDE[rede]}”: é ela que faz a visita
              aparecer em Leitoras.
            </p>
          </div>

          <dl className="flex max-w-[60ch] flex-col gap-2 border-t border-mist-200 pt-3">
            <div className="flex flex-col gap-0.5">
              <dt className="font-bold">Legenda</dt>
              <dd
                suppressHydrationWarning
                className="break-words whitespace-pre-line select-all"
              >
                {legenda}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-bold">
                Texto alternativo (descrição da imagem para quem não vê)
              </dt>
              <dd>{alt}</dd>
            </div>
          </dl>
        </details>
      </div>
      <figure
        aria-label="Prévia da peça"
        className="flex flex-col gap-1.5 sm:col-start-1 sm:row-start-1"
      >
        <div
          className={cn(
            "relative w-40 overflow-hidden rounded-sm border border-ink bg-mist-100 sm:w-full",
            estado === "carregando" && "animate-pulse"
          )}
          style={{ aspectRatio: `${largura} / ${altura}` }}
        >
          {/* PNG gerado na hora pela rota /og: sem otimizador. */}
          <Image
            unoptimized
            src={
              previa ?? caminhoImagem(chave, "feed", undefined, { mini: true })
            }
            alt={`Prévia da imagem do post: ${titulo}`}
            width={largura}
            height={altura}
            className="absolute inset-0 size-full object-cover"
            onLoad={() => setEstado("pronta")}
            onError={() => setEstado("erro")}
          />
          {estado === "erro" && (
            <p
              role="alert"
              className="absolute inset-0 flex items-center bg-mist-100 p-3 text-ui"
            >
              Não deu para gerar a prévia. Recarregue a página.
            </p>
          )}
        </div>
        <figcaption className="text-ui text-ink-muted">
          Post do feed (1080 × 1350)
        </figcaption>
      </figure>
    </div>
  )
}
