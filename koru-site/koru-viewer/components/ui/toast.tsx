"use client"

import * as React from "react"
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from "@phosphor-icons/react"
import { Spinner } from "@/components/ui/spinner"
import { Toaster as Sonner, toast as sonnerToast, type ExternalToast } from "sonner"

/*
 * Toast na identidade (HEU-01, A11Y-09): pílula ink-soft com texto papel,
 * 8 s na tela, anunciado por aria-live (polite) e sem roubar o foco.
 * Montado uma vez em app/layout.tsx.
 *
 * Movimento (MOV-02, 09-movimento.md §4.5): sobe da base em 300ms ease-out
 * e sai em 200ms (sobrescrita do Sonner em app/globals.css).
 *
 * "Desfazer" e "Tentar de novo" acessíveis (HEU-03, WCAG 2.2.1): o Sonner
 * pausa o tempo no hover e no toque, mas não no foco. Quem chega pelo
 * teclado (Alt+T leva aos avisos) também precisa de tempo: com o foco dentro
 * do toast ele não fecha, e ao sair o relógio recomeça dos 8 s.
 *
 * Estrutura do Toaster do @overlens/legacy-components (ícone de
 * "carregando" próprio, no lugar do giro do Sonner): o Spinner do Korú, que
 * respeita reduced-motion. Mudo (aria-hidden): o aviso já é o live region.
 * Ícone por tipo (Phosphor, 20px, cor papel, mudos): sucesso CheckCircle,
 * erro WarningCircle, aviso (neutro, como "Desfeito.") Info; Warning fica
 * para o tipo warning do Sonner. A cor não muda por tipo:
 * destaque sobre ink-soft não teria contraste, então o ícone é que diferencia.
 *
 * Hover dos botões inverte (papel com tinta): ink-soft e ink têm o mesmo
 * valor, então escurecer não daria retorno.
 */

const DURACAO = 8000
const PREFIXO = "koru-toast-"

/** Toasts com ação, pelo id, para poder pausar no foco. */
const comAcao = new Map<string, { mensagem: string; opcoes: ExternalToast }>()
let proximoId = 0

function idDoToast(alvo: EventTarget | null): string | null {
  const el = alvo instanceof HTMLElement ? alvo.closest<HTMLElement>("[data-sonner-toast]") : null
  const classe = el && Array.from(el.classList).find((c) => c.startsWith(PREFIXO))
  return classe ? classe.slice(PREFIXO.length) : null
}

function segurar(id: string | null, duracao: number) {
  const t = id ? comAcao.get(id) : undefined
  if (id && t) sonnerToast(t.mensagem, { ...t.opcoes, id, duration: duracao })
}

export function Toaster() {
  return (
    <div
      className="contents"
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) segurar(idDoToast(e.target), Infinity)
      }}
      onBlur={(e) => {
        const de = idDoToast(e.target)
        if (de !== idDoToast(e.relatedTarget)) segurar(de, DURACAO)
      }}
    >
      <Sonner
        position="bottom-center"
        duration={DURACAO}
        visibleToasts={3}
        gap={8}
        offset={{ bottom: "calc(18px + env(safe-area-inset-bottom) + var(--player-h))" }}
        mobileOffset={{ bottom: "calc(18px + env(safe-area-inset-bottom) + var(--player-h))" }}
        containerAriaLabel="Avisos"
        icons={{
          loading: <Spinner role={undefined} aria-label={undefined} aria-hidden="true" />,
          success: <CheckCircleIcon aria-hidden="true" className="size-5 shrink-0" />,
          error: <WarningCircleIcon aria-hidden="true" className="size-5 shrink-0" />,
          warning: <WarningIcon aria-hidden="true" className="size-5 shrink-0" />,
          info: <InfoIcon aria-hidden="true" className="size-5 shrink-0" />,
        }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "flex w-full items-center gap-3 rounded-lg bg-ink-soft px-5 py-3 font-sans text-ui text-paper shadow-sheet",
            title: "font-medium text-pretty",
            description: "text-paper",
            actionButton:
              "press centro-otico ml-auto inline-flex h-11 shrink-0 items-center rounded-full border border-paper px-4 font-medium text-paper hover:bg-paper hover:text-ink focus-visible:outline-paper",
            cancelButton:
              "press centro-otico inline-flex h-11 shrink-0 items-center rounded-full px-4 text-paper underline hover:bg-paper hover:text-ink focus-visible:outline-paper",
            closeButton:
              "press inline-flex size-11 items-center justify-center rounded-full text-paper hover:bg-paper hover:text-ink focus-visible:outline-paper",
          },
        }}
      />
    </div>
  )
}

type OpcoesToast = Omit<ExternalToast, "action"> & {
  /** Mostra o botão "Desfazer" e chama esta função se tocado. */
  desfazer?: () => void
  /** Mostra o botão "Tentar de novo" (erros, HEU-05) e chama esta função se tocado. */
  tentarDeNovo?: () => void
}

type Tipo = "success" | "error" | "info"

function mostrar(tipo: Tipo, mensagem: string, { desfazer, tentarDeNovo, ...opcoes }: OpcoesToast = {}) {
  const emitir = sonnerToast[tipo]
  const acao = desfazer ?? tentarDeNovo
  if (!acao) return emitir(mensagem, opcoes)

  const id = String(opcoes.id ?? `a${++proximoId}`)
  const completas: ExternalToast = {
    ...opcoes,
    id,
    className: [opcoes.className, PREFIXO + id].filter(Boolean).join(" "),
    action: { label: desfazer ? "Desfazer" : "Tentar de novo", onClick: () => acao() },
    onDismiss: (t) => {
      comAcao.delete(id)
      opcoes.onDismiss?.(t)
    },
    onAutoClose: (t) => {
      comAcao.delete(id)
      opcoes.onAutoClose?.(t)
    },
  }
  comAcao.set(id, { mensagem, opcoes: completas })
  return emitir(mensagem, completas)
}

/** API de avisos em português. Mensagens curtas, sem código de erro. */
export const toast = {
  /** Confirmação curta ("Publicado."). */
  sucesso: (mensagem: string, opcoes?: OpcoesToast) => mostrar("success", mensagem, opcoes),
  /** Erro com 1 ação de correção na própria frase ("Não deu para salvar. Tente de novo."). */
  erro: (mensagem: string, opcoes?: OpcoesToast) => mostrar("error", mensagem, opcoes),
  /** Aviso neutro. */
  aviso: (mensagem: string, opcoes?: OpcoesToast) => mostrar("info", mensagem, opcoes),
  /** Acompanha uma Promise: "carregando" na hora, depois sucesso ou erro. */
  promessa: <T,>(
    promessa: Promise<T>,
    textos: { carregando: string; sucesso: string; erro: string }
  ) =>
    sonnerToast.promise(promessa, {
      loading: textos.carregando,
      success: textos.sucesso,
      error: textos.erro,
    }),
  fechar: (id?: string | number) => sonnerToast.dismiss(id),
}
