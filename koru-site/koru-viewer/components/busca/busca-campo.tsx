"use client"

/*
 * Campo de busca do Korú (P4, MUN-06). Assinatura congelada:
 * `BuscaCampo({ rotulo, autoFocus, aoEscolher })`.
 * Usado no topo do menu (P4), no diálogo de "/" e Ctrl+K (P4) e no topo de
 * /mundo (P3).
 *
 * Padrão combobox + listbox (WAI-ARIA 1.2): o foco fica no campo, ↑ ↓
 * percorrem os resultados, Enter abre, Esc limpa. Resultados agrupados
 * (Livro, Contos, Mundo) com a bolinha de cor; sem resultado, 1 frase com
 * uma sugestão. Sem contagem visível: o total só é anunciado ao leitor de
 * tela.
 */

import * as React from "react"
import { useRouter } from "next/navigation"
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Resultados, achatar } from "@/components/busca/resultados"
import type { ItemBusca, RespostaBusca } from "@/components/busca/tipos"

interface BuscaCampoProps {
  /** Rótulo visível do campo (padrão "Buscar no Korú"). */
  rotulo?: string
  autoFocus?: boolean
  /** Chamado ao escolher um resultado (ex.: fechar o menu). */
  aoEscolher?: (href: string) => void
}

const MINIMO = 2
const ESPERA_MS = 120

// Respostas já vistas nesta aba: voltar a uma busca é instantâneo.
const memoria = new Map<string, RespostaBusca>()

type Estado = "ocioso" | "buscando" | "pronto" | "erro"

export function BuscaCampo({ rotulo = "Buscar no Korú", autoFocus = false, aoEscolher }: BuscaCampoProps) {
  const router = useRouter()
  const base = React.useId().replace(/:/g, "")
  const idCampo = `${base}-campo`
  const idLista = `${base}-lista`
  const idOpcao = React.useCallback((i: number) => `${base}-opcao-${i}`, [base])
  const campoRef = React.useRef<HTMLInputElement>(null)

  const [consulta, setConsulta] = React.useState("")
  const [resposta, setResposta] = React.useState<RespostaBusca | null>(null)
  const [estado, setEstado] = React.useState<Estado>("ocioso")
  const [ativo, setAtivo] = React.useState(-1)

  const termo = consulta.trim()
  const ativa = termo.length >= MINIMO
  const itens = ativa ? achatar(resposta) : []
  const aberto = ativa && (estado === "pronto" || estado === "erro" || resposta !== null)

  // Busca com espera curta e cancelamento da consulta anterior.
  React.useEffect(() => {
    if (termo.length < MINIMO) return
    const chave = termo.toLowerCase()
    const guardada = memoria.get(chave)
    if (guardada) {
      // Resposta já conhecida: aplica no próximo quadro (sem rede).
      const id = requestAnimationFrame(() => {
        setResposta(guardada)
        setEstado("pronto")
        setAtivo(-1)
      })
      return () => cancelAnimationFrame(id)
    }
    const controle = new AbortController()
    const espera = window.setTimeout(async () => {
      setEstado("buscando")
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(termo)}`, { signal: controle.signal })
        if (!r.ok) throw new Error(String(r.status))
        const dados = (await r.json()) as RespostaBusca
        memoria.set(chave, dados)
        setResposta(dados)
        setEstado("pronto")
        setAtivo(-1)
      } catch (e) {
        if ((e as Error).name !== "AbortError") setEstado("erro")
      }
    }, ESPERA_MS)
    return () => {
      controle.abort()
      window.clearTimeout(espera)
    }
  }, [termo])

  // Mantém o item ativo visível ao navegar pelas setas.
  React.useEffect(() => {
    if (ativo < 0) return
    document.getElementById(idOpcao(ativo))?.scrollIntoView({ block: "nearest" })
  }, [ativo, idOpcao])

  function escolher(item: ItemBusca) {
    aoEscolher?.(item.href)
  }

  function aoTeclar(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      if (!itens.length) return
      e.preventDefault()
      setAtivo((i) => (i + 1 >= itens.length ? 0 : i + 1))
    } else if (e.key === "ArrowUp") {
      if (!itens.length) return
      e.preventDefault()
      setAtivo((i) => (i <= 0 ? itens.length - 1 : i - 1))
    } else if (e.key === "Enter") {
      const item = itens[ativo >= 0 ? ativo : 0]
      if (!item) return
      e.preventDefault()
      escolher(item)
      router.push(item.href)
    } else if (e.key === "Escape" && consulta) {
      e.preventDefault()
      limpar()
    }
  }

  function limpar() {
    setConsulta("")
    setResposta(null)
    setEstado("ocioso")
    setAtivo(-1)
    campoRef.current?.focus()
  }

  // No celular, fora de diálogo: leva o campo ao topo para o teclado não cobrir.
  function aoFocar(e: React.FocusEvent<HTMLInputElement>) {
    const el = e.currentTarget
    if (window.innerWidth >= 768 || el.closest("[role='dialog']")) return
    window.setTimeout(() => el.scrollIntoView({ block: "start", behavior: "smooth" }), 250)
  }

  const anuncio = !ativa
    ? ""
    : estado === "buscando"
      ? "Buscando…"
      : estado === "erro"
        ? "A busca não respondeu."
        : resposta
          ? itens.length === 0
            ? "Nada encontrado."
            : itens.length === 1
              ? "1 resultado. Use as setas para percorrer."
              : `${itens.length} resultados. Use as setas para percorrer.`
          : ""

  return (
    <div data-slot="busca-campo" className="w-full scroll-mt-[calc(var(--header-h)+12px)]">
      <label htmlFor={idCampo} className="mb-2 block text-ui font-bold">
        {rotulo}
      </label>
      <div className="relative">
        <MagnifyingGlassIcon aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink" />
        <Input
          ref={campoRef}
          id={idCampo}
          type="search"
          role="combobox"
          aria-expanded={aberto}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={ativo >= 0 ? idOpcao(ativo) : undefined}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          autoFocus={autoFocus}
          value={consulta}
          onChange={(e) => {
            setConsulta(e.target.value)
            if (e.target.value.trim().length < MINIMO) {
              setResposta(null)
              setEstado("ocioso")
              setAtivo(-1)
            }
          }}
          onKeyDown={aoTeclar}
          onFocus={aoFocar}
          className="rounded-full pl-11 pr-12 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {consulta && (
          <button
            type="button"
            onClick={limpar}
            className="absolute right-0.5 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink hover:bg-mist-100"
          >
            <XIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">Limpar busca</span>
          </button>
        )}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      {ativa && (
        <div
          className={cn(
            "mt-3 overflow-hidden rounded-md border border-ink bg-paper text-ink",
            !aberto && estado !== "buscando" && "hidden"
          )}
        >
          {estado === "buscando" && !resposta && (
            <div aria-hidden="true" className="flex flex-col gap-3 p-4">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          )}
          {estado === "erro" && (
            <p className="p-4 text-ui">A busca não respondeu agora. Tente de novo em instantes.</p>
          )}
          {estado !== "erro" && resposta && itens.length === 0 && (
            <p className="p-4 text-ui">
              Nada encontrado para “{termo}”. Tente um nome do mundo, como Bomi Veh ou Amara.
            </p>
          )}
          {/* A listbox existe sempre que o combobox aponta para ela. */}
          {resposta && itens.length > 0 ? (
            <Resultados
              idLista={idLista}
              resposta={resposta}
              ativo={ativo}
              idOpcao={idOpcao}
              aoApontar={setAtivo}
              aoEscolher={escolher}
            />
          ) : (
            <div id={idLista} role="listbox" aria-label="Resultados da busca" hidden />
          )}
        </div>
      )}
      {!ativa && <div id={idLista} role="listbox" aria-label="Resultados da busca" hidden />}
    </div>
  )
}
