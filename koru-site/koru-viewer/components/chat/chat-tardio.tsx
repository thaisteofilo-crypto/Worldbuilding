"use client"

/*
 * Gatilho leve do "Conversar sobre este texto" (PERF-03, ciclo 2).
 * Antes, o ChatLeitura (Sheet do Radix + streaming) baixava na hidratação
 * de toda página de leitura, mesmo sem ninguém abrir. Agora o painel mostra
 * só o botão, com o mesmo desenho e os ARIA do gatilho fechado; o módulo
 * baixa na intenção (apontar, focar, tocar) e o clique abre o painel assim
 * que ele chega.
 */

import * as React from "react"
import { ChatCircleTextIcon } from "@phosphor-icons/react"

import type { ChatLeitura as ChatLeituraTipo } from "@/components/chat/chat-leitura"

type Chat = typeof ChatLeituraTipo

let promessa: Promise<Chat> | null = null
const carregar = () => (promessa ??= import("@/components/chat/chat-leitura").then((m) => m.ChatLeitura))

export function ChatTardio(props: { slug: string; titulo: string; secao: string }) {
  const [Chat, setChat] = React.useState<Chat | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const preparar = React.useCallback(() => {
    void carregar().then((c) => setChat(() => c))
  }, [])

  if (Chat && pedido) return <Chat {...props} abertoInicial />

  return (
    <button
      type="button"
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
      className="inline-flex min-h-11 items-center gap-2 px-1 text-left font-sans text-ui underline underline-offset-4"
    >
      <ChatCircleTextIcon aria-hidden="true" className="size-5 shrink-0" />
      Conversar sobre este texto
    </button>
  )
}
