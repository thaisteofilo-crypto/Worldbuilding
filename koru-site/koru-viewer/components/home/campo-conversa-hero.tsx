"use client"

/*
 * Campo de conversa da hero da home (dez/26, ref. da autora): centrado
 * abaixo do banner. O cartão é o CampoConversa (components/conversa/), o
 * mesmo da página /conversar.
 *
 * Enviar (ou tocar numa sugestão) leva à página de conversa,
 * /conversar?pergunta=…, que envia a pergunta ao abrir e segue a conversa
 * ali. Focar ou apontar o campo já pré-carrega essa página.
 * O círculo flutuante não aparece na home (só nas páginas de leitura).
 */

import * as React from "react"
import { useRouter } from "next/navigation"

import { CampoConversa } from "@/components/conversa/campo-conversa"
import { sugestoesPara } from "@/components/chat/sugestoes"

export function CampoConversaHero({ className, rota = "/" }: { className?: string; rota?: string }) {
  const router = useRouter()
  const preparar = () => router.prefetch("/conversar")
  const campo = React.useRef<HTMLTextAreaElement>(null)
  const [texto, setTexto] = React.useState("")
  const sugestoes = sugestoesPara(rota).slice(0, 3)

  function perguntar(p: string) {
    const pergunta = p.trim()
    if (!pergunta) return campo.current?.focus()
    router.push(`/conversar?pergunta=${encodeURIComponent(pergunta)}`)
  }

  return (
    <CampoConversa
      data-slot="campo-conversa-hero"
      texto={texto}
      aoMudarTexto={setTexto}
      aoEnviar={perguntar}
      sugestoes={sugestoes}
      campoRef={campo}
      destaque
      alturaCampo="min-h-24 md:min-h-28"
      onFocus={preparar}
      onPointerEnter={preparar}
      onTouchStart={preparar}
      className={className}
    />
  )
}
