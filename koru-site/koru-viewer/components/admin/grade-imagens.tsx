"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import type { UsoImagem } from "@/lib/contracts"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { FALHA_DE_REDE } from "./acao-segura"
import { ItemMenu, MenuOpcoes } from "./menu-opcoes"
import { SeletorArquivo } from "./seletor-arquivo"

/*
 * Grade de imagens (ADM-03, UX-01). Tocar num item abre a escolha do arquivo
 * e, escolhido, a troca acontece sozinha: porta → tipo → item → arquivo = 4
 * toques. Sem imagem, aparece a capa gerada (é ela que o leitor mostra).
 * Três colunas já no celular (a página ficava longa demais); "Voltar à capa
 * gerada" só aparece sob demanda, no menu do item que tem imagem.
 */

export interface ItemGrade {
  chave: string
  titulo: string
  cores: readonly [string, string]
  url: string | null
  /** Só nos espaços de imagem `slot-*` (IDV-06): descrição editável da imagem. */
  alt?: string
}

const ACEITA = "image/jpeg,image/png,image/webp,image/avif"

type Resposta = { arquivada?: string | null }

/* Envio com progresso real (HEU-01): fetch não informa o upload; XHR sim. */
function enviarComProgresso(corpo: FormData, aoProgredir: (fracao: number) => void): Promise<Resposta> {
  return new Promise((resolver, rejeitar) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/admin/imagens")
    xhr.responseType = "json"
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) aoProgredir(e.loaded / e.total)
    }
    xhr.onerror = () => rejeitar(new Error(FALHA_DE_REDE.erro))
    xhr.onload = () => {
      const dados = (xhr.response ?? {}) as Resposta & { error?: string }
      if (xhr.status >= 200 && xhr.status < 300) resolver(dados)
      else rejeitar(new Error(dados.error ?? "Não deu para concluir. Tente de novo."))
    }
    xhr.send(corpo)
  })
}

/*
 * HEU-01: sem rede, fetch rejeita com "Failed to fetch" (em inglês). Aqui a
 * queda vira a frase de FALHA_DE_REDE, em português e com a próxima ação.
 */
export async function chamar(
  metodo: "POST" | "DELETE" | "PATCH" | "PUT",
  corpo: FormData | object,
  aoProgredir?: (fracao: number) => void
): Promise<Resposta> {
  if (corpo instanceof FormData && aoProgredir) return enviarComProgresso(corpo, aoProgredir)
  let res: Response
  try {
    res = await fetch("/api/admin/imagens", {
      method: metodo,
      body: corpo instanceof FormData ? corpo : JSON.stringify(corpo),
      headers: corpo instanceof FormData ? undefined : { "Content-Type": "application/json" },
    })
  } catch {
    throw new Error(FALHA_DE_REDE.erro)
  }
  const dados = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(dados.error ?? "Não deu para concluir. Tente de novo.")
  return dados as Resposta
}

/* Barra de envio determinada (HEU-01): avança com o upload, sem saltos. */
export function BarraEnvio({ fracao, className }: { fracao: number; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, fracao)) * 100)
  return (
    <span
      role="progressbar"
      aria-label="Enviando"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn("flex flex-col gap-1 rounded-md bg-ink-soft px-2 py-1 text-ui text-paper", className)}
    >
      <span>Enviando {pct}%</span>
      <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-paper/30">
        <span
          className="block h-full origin-left rounded-full bg-paper transition-transform duration-150 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </span>
    </span>
  )
}

function semAcento(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

export function GradeImagens({ uso, itens, permitirNova = false }: { uso: UsoImagem; itens: ItemGrade[]; permitirNova?: boolean }) {
  const router = useRouter()
  const [previas, setPrevias] = React.useState<Record<string, string | null>>({})
  const [ocupado, setOcupado] = React.useState<string | null>(null)
  const [progresso, setProgresso] = React.useState(0)
  // ADM-03: com muitas capas, um campo de busca encurta a rolagem no celular.
  const [busca, setBusca] = React.useState("")
  const comBusca = itens.length > 12
  const termo = semAcento(busca.trim())
  const visiveis = termo ? itens.filter((i) => semAcento(i.titulo).includes(termo)) : itens

  async function trocar(chave: string, arquivo: File | undefined) {
    if (!arquivo || ocupado) return
    setOcupado(chave)
    setProgresso(0)
    const form = new FormData()
    form.set("uso", uso)
    form.set("chave", chave)
    form.set("arquivo", arquivo)
    const local = URL.createObjectURL(arquivo)
    try {
      const { arquivada } = await chamar("POST", form, setProgresso)
      setPrevias((p) => ({ ...p, [chave]: local }))
      router.refresh()
      toast.sucesso("Imagem trocada.", {
        desfazer: () => void desfazer(chave, arquivada ?? null),
      })
    } catch (e) {
      URL.revokeObjectURL(local)
      toast.erro((e as Error).message, { tentarDeNovo: () => void trocar(chave, arquivo) })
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
      toast.erro((e as Error).message, { tentarDeNovo: () => void tirar(chave) })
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
    <div className="flex flex-col gap-4">
    {comBusca && (
      <>
        <label htmlFor={`busca-${uso}`} className="sr-only">
          Buscar pelo título
        </label>
        <Input
          id={`busca-${uso}`}
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar pelo título"
          autoComplete="off"
          className="sm:max-w-xs"
        />
        {visiveis.length === 0 && (
          <p className="text-ui" role="status">
            Nenhuma imagem com esse título.
          </p>
        )}
      </>
    )}
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
      {permitirNova && (
        <li>
          <label className="group flex cursor-pointer flex-col gap-1.5">
            <span className="press-grande flex aspect-[2/3] items-center justify-center rounded-sm border border-dashed border-ink bg-mist-50 text-ui font-bold group-hover:bg-mist-100 group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-ink">
              + Adicionar
            </span>
            <span className="text-ui">Nova imagem</span>
            <SeletorArquivo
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
      {visiveis.map((item) => {
        const previa = item.chave in previas ? previas[item.chave] : item.url
        const id = `img-${uso}-${item.chave}`
        return (
          <li key={item.chave} className="relative flex flex-col gap-1">
            <label htmlFor={id} className="press-grande group flex cursor-pointer flex-col gap-1" aria-busy={ocupado === item.chave || undefined}>
              <span
                className={cn(
                  "relative block aspect-[2/3] overflow-hidden rounded-sm border border-ink",
                  "group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-ink"
                )}
              >
                {previa ? (
                  <Image src={previa} alt="" fill unoptimized sizes="(min-width: 640px) 300px, 50vw" className="object-cover" />
                ) : (
                  <GrafismoDoppler chave={item.chave} proporcao={2 / 3} className="size-full" />
                )}
                {ocupado === item.chave && <BarraEnvio fracao={progresso} className="absolute inset-x-1 bottom-1" />}
              </span>
              <span className="line-clamp-2 text-ui font-medium">{item.titulo}</span>
              <span className="sr-only">: trocar imagem</span>
              <SeletorArquivo
                id={id}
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
              <MenuOpcoes
                rotulo={`Opções: ${item.titulo}`}
                className="absolute right-1 top-1 border border-ink bg-paper hover:bg-mist-100"
              >
                <ItemMenu onSelect={() => document.getElementById(id)?.click()}>Trocar imagem</ItemMenu>
                <ItemMenu onSelect={() => void tirar(item.chave)}>Voltar à capa gerada</ItemMenu>
              </MenuOpcoes>
            )}
          </li>
        )
      })}
    </ul>
    </div>
  )
}

/* Descrição (alt) do espaço de imagem: salva ao sair do campo ou com Enter (IDV-06). */
export function CampoAlt({ uso, chave, inicial }: { uso: UsoImagem; chave: string; inicial: string }) {
  const [valor, setValor] = React.useState(inicial)
  const salvo = React.useRef(inicial)
  const [estado, setEstado] = React.useState<"" | "Salvando…" | "Salvo">("")
  const ajuda = `alt-${uso}-${chave}-ajuda`
  async function salvar() {
    if (valor.trim() === salvo.current) return
    const anterior = salvo.current
    setEstado("Salvando…")
    try {
      await chamar("PUT", { uso, chave, alt: valor })
      salvo.current = valor.trim()
      setEstado("Salvo")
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
      setEstado("")
      // HEU-01: a falha traz 1 ação de correção.
      toast.erro((e as Error).message, { tentarDeNovo: () => void salvar() })
    }
  }
  return (
    <label className="flex flex-col gap-1 text-ui">
      {/* HEU-01: o estado do salvamento fica junto do campo, como em Configurações. */}
      <span className="flex items-baseline gap-2">
        Descrição da imagem
        <span className="ml-auto" aria-live="polite">
          {estado}
        </span>
      </span>
      <span id={ajuda} className="text-ink-muted">Uma frase sobre o que a imagem mostra, para quem não vê. Salva sozinha.</span>
      <Input
        aria-describedby={ajuda}
        data-slot="alt-slot"
        value={valor}
        maxLength={200}
        placeholder="Ex.: luz dourada caindo do teto da floresta"
        onChange={(e) => {
          setValor(e.target.value)
          setEstado("")
        }}
        onBlur={() => void salvar()}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur()
        }}
      />
    </label>
  )
}
