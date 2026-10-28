"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ImageIcon, TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react"

import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { CampoAlt, chamar } from "./grade-imagens"

/*
 * Banners (painel original, agora com a troca atual): uma faixa por área do
 * site, com prévia imediata, "Trocar imagem" e "Remover". Remover arquiva e
 * oferece Desfazer; sem imagem, o site mostra a capa gerada.
 */

export interface BannerItem {
  chave: string
  titulo: string
  onde: string
  url: string | null
  alt?: string
}

const ACEITA = "image/jpeg,image/png,image/webp,image/avif"

export function Banners({ itens }: { itens: BannerItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">
      {itens.map((item) => (
        <BannerCard key={item.chave} item={item} />
      ))}
    </ul>
  )
}

function BannerCard({ item }: { item: BannerItem }) {
  const router = useRouter()
  const entrada = React.useRef<HTMLInputElement>(null)
  const [previa, setPrevia] = React.useState<string | null | undefined>(undefined)
  const [ocupado, setOcupado] = React.useState(false)
  const atual = previa === undefined ? item.url : previa

  async function desfazer(arquivada: string | null) {
    try {
      await chamar("PATCH", { uso: "home", chave: item.chave, arquivada })
      setPrevia(undefined)
      router.refresh()
      toast.aviso("Desfeito.")
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }

  async function trocar(arquivo: File | undefined) {
    if (!arquivo || ocupado) return
    setOcupado(true)
    const local = URL.createObjectURL(arquivo)
    setPrevia(local)
    const form = new FormData()
    form.set("uso", "home")
    form.set("chave", item.chave)
    form.set("arquivo", arquivo)
    try {
      const { arquivada } = await chamar("POST", form)
      router.refresh()
      toast.sucesso("Banner trocado.", { desfazer: () => void desfazer(arquivada ?? null) })
    } catch (e) {
      URL.revokeObjectURL(local)
      setPrevia(undefined)
      toast.erro((e as Error).message)
    } finally {
      setOcupado(false)
    }
  }

  async function remover() {
    if (ocupado) return
    setOcupado(true)
    try {
      const { arquivada } = await chamar("DELETE", { uso: "home", chave: item.chave })
      setPrevia(null)
      router.refresh()
      toast.sucesso("Banner removido. O site volta a usar a capa gerada.", { desfazer: () => void desfazer(arquivada ?? null) })
    } catch (e) {
      toast.erro((e as Error).message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <li className="flex flex-col gap-3" data-banner={item.chave}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-sm border border-ink" aria-busy={ocupado || undefined}>
        {atual ? (
          <Image src={atual} alt="" fill unoptimized sizes="(min-width: 768px) 460px, 100vw" className="object-cover" />
        ) : (
          <GrafismoDoppler chave={item.chave} proporcao={16 / 9} className="size-full" />
        )}
        {ocupado && <span className="absolute inset-x-0 bottom-0 bg-ink-soft px-2 py-1 text-caption text-paper">Enviando…</span>}
      </div>
      <div>
        <h3 className="font-serif text-obra font-bold">{item.titulo}</h3>
        <p id={`banner-${item.chave}-onde`} className="text-caption text-ink-soft">
          {item.onde}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secundaria" size="compacto" onClick={() => entrada.current?.click()} disabled={ocupado}>
          {atual ? <ImageIcon aria-hidden="true" /> : <UploadSimpleIcon aria-hidden="true" />}
          {atual ? "Trocar imagem" : "Enviar imagem"}
        </Button>
        {atual && (
          <Button variant="secundaria" size="compacto" onClick={() => void remover()} disabled={ocupado}>
            <TrashIcon aria-hidden="true" />
            Remover
          </Button>
        )}
        <input
          ref={entrada}
          type="file"
          accept={ACEITA}
          className="sr-only"
          tabIndex={-1}
          aria-label={`Escolher imagem: ${item.titulo}`}
          aria-describedby={`banner-${item.chave}-onde`}
          onChange={(e) => {
            void trocar(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </div>
      {item.alt !== undefined && <CampoAlt uso="home" chave={item.chave} inicial={item.alt} />}
    </li>
  )
}
