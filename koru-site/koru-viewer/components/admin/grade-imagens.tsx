"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import type { UsoImagem } from "@/lib/contracts"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

/*
 * Grade de imagens (ADM-03). Tocar num item abre a escolha do arquivo e,
 * escolhido, a troca acontece sozinha: porta → tipo → item → arquivo = 4
 * toques. Sem imagem, aparece a capa gerada (é ela que o leitor mostra).
 */

interface ItemGrade {
  chave: string
  titulo: string
  cores: readonly [string, string]
  url: string | null
  /** Só nos espaços de imagem `slot-*` (IDV-06): descrição editável da imagem. */
  alt?: string
}

const ACEITA = "image/jpeg,image/png,image/webp,image/avif"

export async function chamar(metodo: "POST" | "DELETE" | "PATCH" | "PUT", corpo: FormData | object) {
  const res = await fetch("/api/admin/imagens", {
    method: metodo,
    body: corpo instanceof FormData ? corpo : JSON.stringify(corpo),
    headers: corpo instanceof FormData ? undefined : { "Content-Type": "application/json" },
  })
  const dados = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(dados.error ?? "Não deu para concluir. Tente de novo.")
  return dados as { arquivada?: string | null }
}

export function GradeImagens({ uso, itens, permitirNova = false }: { uso: UsoImagem; itens: ItemGrade[]; permitirNova?: boolean }) {
  const router = useRouter()
  const [previas, setPrevias] = React.useState<Record<string, string | null>>({})
  const [ocupado, setOcupado] = React.useState<string | null>(null)

  async function trocar(chave: string, arquivo: File | undefined) {
    if (!arquivo || ocupado) return
    setOcupado(chave)
    const form = new FormData()
    form.set("uso", uso)
    form.set("chave", chave)
    form.set("arquivo", arquivo)
    const local = URL.createObjectURL(arquivo)
    try {
      const { arquivada } = await chamar("POST", form)
      setPrevias((p) => ({ ...p, [chave]: local }))
      router.refresh()
      toast.sucesso("Imagem trocada.", {
        desfazer: () => void desfazer(chave, arquivada ?? null),
      })
    } catch (e) {
      URL.revokeObjectURL(local)
      toast.erro((e as Error).message)
    } finally {
      setOcupado(null)
    }
  }

  async function tirar(chave: string) {
    setOcupado(chave)
    try {
      const { arquivada } = await chamar("DELETE", { uso, chave })
      setPrevias((p) => ({ ...p, [chave]: null }))
      router.refresh()
      toast.sucesso("Imagem arquivada. Volta a capa gerada.", { desfazer: () => void desfazer(chave, arquivada ?? null) })
    } catch (e) {
      toast.erro((e as Error).message)
    } finally {
      setOcupado(null)
    }
  }

  async function desfazer(chave: string, arquivada: string | null) {
    try {
      await chamar("PATCH", { uso, chave, arquivada })
      setPrevias((p) => {
        const resto = { ...p }
        delete resto[chave]
        return resto
      })
      router.refresh()
      toast.aviso("Desfeito.")
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }

  function novaChave() {
    return `cena-${Date.now().toString(36)}`
  }

  return (
    <ul className="grid grid-cols-2 gap-x-2.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
      {permitirNova && (
        <li>
          <label className="group flex cursor-pointer flex-col gap-1.5">
            <span className="flex aspect-[2/3] items-center justify-center rounded-sm border border-dashed border-ink bg-mist-50 text-ui font-bold group-hover:bg-mist-100 group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-ink">
              + Adicionar
            </span>
            <span className="text-ui">Nova imagem</span>
            <input
              type="file"
              accept={ACEITA}
              className="sr-only"
              onChange={(e) => {
                void trocar(novaChave(), e.target.files?.[0])
                e.target.value = ""
              }}
            />
          </label>
        </li>
      )}
      {itens.map((item) => {
        const previa = item.chave in previas ? previas[item.chave] : item.url
        const id = `img-${uso}-${item.chave}`
        return (
          <li key={item.chave} className="flex flex-col gap-1.5">
            <label htmlFor={id} className="group flex cursor-pointer flex-col gap-1.5" aria-busy={ocupado === item.chave || undefined}>
              <span
                className={cn(
                  "relative block aspect-[2/3] overflow-hidden rounded-sm border border-ink",
                  "group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-ink"
                )}
              >
                {previa ? (
                  <Image src={previa} alt="" fill unoptimized sizes="(min-width: 992px) 25vw, 50vw" className="object-cover" />
                ) : (
                  <GrafismoDoppler chave={item.chave} proporcao={2 / 3} className="size-full" />
                )}
                {ocupado === item.chave && (
                  <span className="absolute inset-x-0 bottom-0 bg-ink-soft px-2 py-1 text-caption text-paper">Enviando…</span>
                )}
              </span>
              <span className="font-serif text-obra font-bold md:font-normal md:wght-hover">{item.titulo}</span>
              <span className="sr-only">{previa ? ": trocar imagem" : ": enviar imagem (agora com a capa gerada)"}</span>
              <input
                id={id}
                type="file"
                accept={ACEITA}
                className="sr-only"
                disabled={ocupado !== null}
                onChange={(e) => {
                  void trocar(item.chave, e.target.files?.[0])
                  e.target.value = ""
                }}
              />
            </label>
            {item.alt !== undefined && <CampoAlt uso={uso} chave={item.chave} inicial={item.alt} />}
            {previa && (
              <Button variant="secundaria" size="compacto" className="max-w-full self-start" onClick={() => tirar(item.chave)}>
                Remover
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* Descrição (alt) do espaço de imagem: salva ao sair do campo ou com Enter (IDV-06). */
export function CampoAlt({ uso, chave, inicial }: { uso: UsoImagem; chave: string; inicial: string }) {
  const [valor, setValor] = React.useState(inicial)
  const salvo = React.useRef(inicial)
  const ajuda = `alt-${uso}-${chave}-ajuda`
  async function salvar() {
    if (valor.trim() === salvo.current) return
    const anterior = salvo.current
    try {
      await chamar("PUT", { uso, chave, alt: valor })
      salvo.current = valor.trim()
      toast.sucesso("Descrição salva.", {
        desfazer: async () => {
          try {
            await chamar("PUT", { uso, chave, alt: anterior })
            salvo.current = anterior
            setValor(anterior)
            toast.aviso("Desfeito.")
          } catch (e) {
            toast.erro((e as Error).message)
          }
        },
      })
    } catch (e) {
      toast.erro((e as Error).message)
    }
  }
  return (
    <label className="flex flex-col gap-1 text-caption text-ink-soft">
      Descrição da imagem
      <span id={ajuda}>Uma frase sobre o que a imagem mostra, para quem não vê. Se ela for só enfeite, deixe em branco. Salva sozinha ao sair do campo.</span>
      <Input
        aria-describedby={ajuda}
        data-slot="alt-slot"
        value={valor}
        maxLength={200}
        placeholder="Ex.: luz dourada caindo do teto da floresta"
        onChange={(e) => setValor(e.target.value)}
        onBlur={() => void salvar()}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur()
        }}
      />
    </label>
  )
}
