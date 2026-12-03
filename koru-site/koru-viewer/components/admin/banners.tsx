"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { CaretDownIcon, ImageIcon, TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react"

import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { BarraEnvio, CampoAlt, chamar } from "./grade-imagens"
import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { SeletorArquivo } from "./seletor-arquivo"

/*
 * Banners (R6: PAR-03, A4, HEU-12; IDV-06, FORM-01): um item por área do
 * site, com 1 controle só, a pílula "Trocar imagem" (ou "Enviar imagem"),
 * que abre a escolha do arquivo. A miniatura é só imagem, grande (largura
 * toda no celular, 320px ao lado do nome no computador). A troca tem prévia
 * imediata, barra de envio real e Desfazer no aviso; logo depois de trocar,
 * o campo da descrição aparece ali mesmo. As descrições de todas as imagens
 * e "Voltar à capa gerada" moram juntas em DescricoesDosBanners, recolhidas.
 */

export interface BannerItem {
  chave: string
  titulo: string
  onde: string
  url: string | null
  alt?: string
}

const ACEITA = "image/jpeg,image/png,image/webp,image/avif"

export function Banners({ itens, destaque }: { itens: BannerItem[]; /** Chave da imagem cuja troca é a ação principal da tela (pílula preta). */ destaque?: string }) {
  return (
    <ul className="flex flex-col gap-8">
      {itens.map((item) => (
        <BannerCard key={item.chave} item={item} principal={item.chave === destaque} />
      ))}
    </ul>
  )
}

function BannerCard({ item, principal = false }: { item: BannerItem; principal?: boolean }) {
  const router = useRouter()
  const entrada = React.useRef<HTMLInputElement>(null)
  const [previa, setPrevia] = React.useState<string | null | undefined>(undefined)
  const [ocupado, setOcupado] = React.useState(false)
  const [progresso, setProgresso] = React.useState<number | null>(null)
  const [trocou, setTrocou] = React.useState(false)
  const atual = previa === undefined ? item.url : previa

  async function desfazer(arquivada: string | null) {
    try {
      await chamar("PATCH", { uso: "home", chave: item.chave, arquivada })
      setPrevia(undefined)
      setTrocou(false)
      router.refresh()
      toast.aviso("Desfeito.")
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }

  async function trocar(arquivo: File | undefined) {
    if (!arquivo || ocupado) return
    setOcupado(true)
    setProgresso(0)
    const local = URL.createObjectURL(arquivo)
    setPrevia(local)
    const form = new FormData()
    form.set("uso", "home")
    form.set("chave", item.chave)
    form.set("arquivo", arquivo)
    try {
      const { arquivada } = await chamar("POST", form, setProgresso)
      setTrocou(true)
      router.refresh()
      toast.sucesso("Imagem trocada.", { desfazer: () => void desfazer(arquivada ?? null) })
    } catch (e) {
      URL.revokeObjectURL(local)
      setPrevia(undefined)
      toast.erro((e as Error).message, { tentarDeNovo: () => void trocar(arquivo) })
    } finally {
      setOcupado(false)
      setProgresso(null)
    }
  }

  return (
    <li className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6" data-banner={item.chave}>
      {/* Miniatura: só imagem, sem toque (FORM-01). A ação é a pílula ao lado. */}
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-md border border-ink bg-mist-100 sm:w-80">
        {atual ? (
          <Image src={atual} alt="" fill unoptimized sizes="(min-width: 640px) 320px, 100vw" className="object-cover" />
        ) : (
          <GrafismoDoppler chave={item.chave} proporcao={16 / 9} className="size-full" />
        )}
        {progresso !== null && <BarraEnvio fracao={progresso} className="absolute inset-x-1.5 bottom-1.5" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <h3 className="text-ui font-bold">{item.titulo}</h3>
        <p id={`banner-${item.chave}-onde`} className="max-w-[56ch] text-ui text-ink-muted">
          {item.onde}
        </p>
        <Button
          variant={principal ? "primaria" : "secundaria"}
          size="compacto"
          className="mt-3"
          onClick={() => entrada.current?.click()}
          carregando={ocupado}
          aria-label={`${atual ? "Trocar imagem" : "Enviar imagem"}: ${item.titulo}`}
          aria-describedby={`banner-${item.chave}-onde`}
        >
          {atual ? <ImageIcon aria-hidden="true" /> : <UploadSimpleIcon aria-hidden="true" />}
          {atual ? "Trocar imagem" : "Enviar imagem"}
        </Button>
        {trocou && (
          <div className="mt-4 w-full">
            <CampoAlt uso="home" chave={item.chave} inicial={item.alt ?? ""} />
          </div>
        )}
      </div>
      <SeletorArquivo
        ref={entrada}
        accept={ACEITA}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void trocar(e.target.files?.[0])
          e.target.value = ""
        }}
      />
    </li>
  )
}

function VoltarACapaGerada({ item }: { item: BannerItem }) {
  const router = useRouter()
  const [ocupado, setOcupado] = React.useState(false)
  async function remover() {
    if (ocupado) return
    setOcupado(true)
    try {
      const { arquivada } = await chamar("DELETE", { uso: "home", chave: item.chave })
      router.refresh()
      toast.sucesso("Imagem removida. O site volta a usar a capa gerada.", {
        desfazer: async () => {
          try {
            await chamar("PATCH", { uso: "home", chave: item.chave, arquivada: arquivada ?? null })
            router.refresh()
            toast.aviso("Desfeito.")
          } catch (e) {
            toast.erro((e as Error).message)
          }
        },
      })
    } catch (e) {
      toast.erro((e as Error).message)
    } finally {
      setOcupado(false)
    }
  }
  return (
    <Button variant="secundaria" size="compacto" className="self-start" onClick={() => void remover()} carregando={ocupado}>
      <TrashIcon aria-hidden="true" />
      Voltar à capa gerada
    </Button>
  )
}

/**
 * Descrições de todas as imagens, num grupo recolhido (1 controle à vista).
 * Dentro, por área: o campo da descrição e, se há imagem enviada, "Voltar à
 * capa gerada" (com Desfazer).
 */
export function DescricoesDosBanners({ grupos }: { grupos: { id: string; titulo: string; itens: BannerItem[] }[] }) {
  return (
    <details className={`group/desc border-y border-ink ${DETALHES_SUAVE}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 text-ui font-bold [&::-webkit-details-marker]:hidden">
        Descrições das imagens
        <CaretDownIcon size={18} aria-hidden="true" className="ml-auto transition-transform duration-200 ease-out group-open/desc:rotate-180" />
      </summary>
      <div className="flex flex-col gap-8 pb-6 pt-2">
        {grupos.map((g) => (
          <section key={g.id} aria-label={g.titulo} className="flex flex-col gap-6">
            <h3 className="text-ui font-bold">{g.titulo}</h3>
            {g.itens.map((item) => (
              <div key={item.chave} className="flex flex-col gap-3">
                <p className="text-ui">{item.titulo}</p>
                <CampoAlt uso="home" chave={item.chave} inicial={item.alt ?? ""} />
                {item.url && <VoltarACapaGerada item={item} />}
              </div>
            ))}
          </section>
        ))}
      </div>
    </details>
  )
}
