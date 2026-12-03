"use client"

/*
 * Gatilho leve do "Conversar sobre este texto" (PERF-03, ciclo 2).
 * O ChatLeitura (Sheet do Radix + streaming) só baixa na intenção
 * (apontar, focar, tocar); o clique abre o painel assim que ele chega.
 *
 * R6 (CTL-01): na leitura, o pedido vem do item "Conversar sobre este
 * texto" da caixa de controles (components/leitura/controles-leitura.tsx),
 * que fecha o próprio popover e dispara `abrirConversaLeitura()`. Aqui fica
 * só o ouvinte (`semGatilho`), montado fora do popover, para a conversa não
 * fechar junto com ele. Ao fechar, o foco volta ao botão que abriu.
 */

import * as React from "react"
import { ChatCircleTextIcon } from "@phosphor-icons/react"

import type { ChatLeitura as ChatLeituraTipo } from "@/components/chat/chat-leitura"
import { Button } from "@/components/ui/button"

type Chat = typeof ChatLeituraTipo

let promessa: Promise<Chat> | null = null
const carregar = () => (promessa ??= import("@/components/chat/chat-leitura").then((m) => m.ChatLeitura))

const EVENTO_ABRIR = "koru:abrir-conversa-leitura"

/** Baixa o módulo da conversa (intenção: apontar ou focar o item que a abre). */
export function prepararConversa() {
  void carregar()
}

/** Abre a conversa da página; `devolver` é o elemento que recebe o foco ao fechar. */
export function abrirConversaLeitura(devolver?: HTMLElement | null) {
  window.dispatchEvent(new CustomEvent(EVENTO_ABRIR, { detail: { devolver: devolver ?? null } }))
}

interface ChatTardioProps {
  slug: string
  titulo: string
  secao: string
  /** Sem botão próprio: abre por `abrirConversaLeitura()`. */
  semGatilho?: boolean
}

export function ChatTardio({ semGatilho = false, ...props }: ChatTardioProps) {
  const [Chat, setChat] = React.useState<Chat | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const [vez, setVez] = React.useState(0)
  const devolver = React.useRef<HTMLElement | null>(null)
  const preparar = React.useCallback(() => {
    void carregar().then((c) => setChat(() => c))
  }, [])

  React.useEffect(() => {
    if (!semGatilho) return
    const abrir = (e: Event) => {
      devolver.current = (e as CustomEvent<{ devolver: HTMLElement | null }>).detail?.devolver ?? null
      void carregar().then((c) => {
        setChat(() => c)
        // Cada pedido monta uma conversa nova já aberta (a conversa em si fica no estado do módulo).
        setVez((v) => v + 1)
      })
    }
    window.addEventListener(EVENTO_ABRIR, abrir)
    return () => window.removeEventListener(EVENTO_ABRIR, abrir)
  }, [semGatilho])

  if (semGatilho) {
    if (!Chat || vez === 0) return null
    return <Chat key={vez} {...props} gatilho="nenhum" abertoInicial focoAoFechar={() => devolver.current} />
  }

  if (Chat && pedido) return <Chat {...props} abertoInicial />

  return (
    <Button
      variant="secundaria"
      size="compacto"
      data-slot="abrir-chat"
      aria-haspopup="dialog"
      aria-expanded={false}
      onPointerEnter={preparar}
      onFocus={preparar}
      onTouchStart={preparar}
      onClick={() => {
        preparar()
        setPedido(true)
      }}
    >
      <ChatCircleTextIcon aria-hidden="true" className="size-5 shrink-0" />
      Conversar sobre este texto
    </Button>
  )
}
