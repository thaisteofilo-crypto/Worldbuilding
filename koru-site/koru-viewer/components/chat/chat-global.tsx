"use client"

/*
 * "Conversar com a história": o chat em todas as telas do leitor.
 * Montado uma vez em app/(viewer)/layout.tsx, ao lado do AudioTardio, para
 * a conversa sobreviver à navegação (e ao recarregar, via sessionStorage).
 *
 * Leve na hidratação (PERF-03): aqui só há o círculo da pilha flutuante.
 * O ChatLeitura (Sheet do Radix + streaming) baixa na intenção (apontar,
 * focar, tocar) e o clique abre o painel assim que ele chega.
 *
 * Na leitura (/livro, /contos, /biblia e /mundo) a caixa de controles já tem
 * "Conversar sobre este texto" (R6, CTL-01): o flutuante some. Exatamente um
 * ponto de entrada em cada tela pública.
 *
 * O círculo se arrasta para qualquer ponto da tela (use-arrastar.ts); um
 * toque que anda menos de 6px continua abrindo. "Voltar ao canto", dentro
 * da conversa, devolve o círculo ao lugar de origem.
 *
 * Nunca por cima do conteúdo (R6: RESP-01, UI-01, HIE-01): no canto, se o
 * círculo cairia sobre um link, botão, campo ou título da página (ex.: "Ler
 * o conto de <nome>" no 1º viewport das fichas, a 320 e 390), ele sai de
 * cena (opacidade e visibility, 150ms) e volta quando a rolagem tira o
 * conteúdo de baixo dele. Não some com o foco dentro, com a conversa
 * aberta nem depois de a leitora arrastá-lo (ali a posição é escolha dela).
 */

import * as React from "react"
import { usePathname } from "next/navigation"
import { ChatCircleTextIcon } from "@phosphor-icons/react"

import type { ChatLeitura as ChatLeituraTipo } from "@/components/chat/chat-leitura"
import { sugestoesPara } from "@/components/chat/sugestoes"
import { useArrastar } from "@/components/chat/use-arrastar"
import { FloatingButton, FloatingStack } from "@/components/ui/floating-button"
import { cn } from "@/lib/utils"
import styles from "./chat-global.module.css"

type Chat = typeof ChatLeituraTipo

const ROTULO = "Conversar com a história"
const CHAVE = "koru-chat-global"
// R6 (CTL-01): /mundo também é leitura, com a mesma caixa de controles (conversa no "Aa").
const ROTA_DE_LEITURA = /^\/(livro\/|contos\/|biblia\/|mundo(\/|$))/

/* O que o círculo não pode cobrir (o conjunto da medição de sobreposição, mais o <summary> das fichas). */
const CONTEUDO =
  'main a[href], main button, main input, main select, main textarea, main summary, main h1, main h2, main h3, main [role="button"]'
const FOLGA = 4

/** O círculo, no lugar dele, cobriria algum interativo ou título da página? */
function cobreConteudo(pilha: HTMLElement): boolean {
  const r = pilha.getBoundingClientRect()
  if (r.width === 0) return false
  for (const el of document.querySelectorAll<HTMLElement>(CONTEUDO)) {
    if (pilha.contains(el)) continue
    const c = el.getBoundingClientRect()
    if (c.bottom <= r.top - FOLGA || c.top >= r.bottom + FOLGA || c.right <= r.left - FOLGA || c.left >= r.right + FOLGA) continue
    if (c.width <= 1 || c.height <= 1) continue
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    return true
  }
  return false
}

let promessa: Promise<Chat> | null = null
const carregar = () => (promessa ??= import("@/components/chat/chat-leitura").then((m) => m.ChatLeitura))

export function ChatGlobal() {
  const pathname = usePathname()
  const [Chat, setChat] = React.useState<Chat | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const { ref: refPilha, ...arrasto } = useArrastar<HTMLDivElement>("gatilho")
  const preparar = React.useCallback(() => {
    void carregar().then((c) => setChat(() => c))
  }, [])

  const oculto = !!pathname?.startsWith("/admin") || ROTA_DE_LEITURA.test(pathname ?? "")
  const aberto = Boolean(Chat && pedido)
  const arrastado = Boolean(arrasto.pos)

  // RESP-01, UI-01: sai de cena enquanto cobriria o conteúdo da página.
  const [afastado, setAfastado] = React.useState(false)
  React.useEffect(() => {
    if (oculto || aberto || arrastado) {
      setAfastado(false)
      return
    }
    let quadro = 0
    const medir = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(() => {
        const pilha = refPilha.current
        if (!pilha || pilha.contains(document.activeElement)) return setAfastado(false)
        setAfastado(cobreConteudo(pilha))
      })
    }
    medir()
    // A página nova chega por partes (streaming, fontes, imagens).
    const tempos = [120, 400, 1200, 2500].map((ms) => window.setTimeout(medir, ms))
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir)
    ro?.observe(document.body)
    window.addEventListener("scroll", medir, { passive: true })
    window.addEventListener("resize", medir)
    return () => {
      cancelAnimationFrame(quadro)
      tempos.forEach(clearTimeout)
      ro?.disconnect()
      window.removeEventListener("scroll", medir)
      window.removeEventListener("resize", medir)
    }
  }, [oculto, aberto, arrastado, pathname, refPilha])

  // Ao sumir (entrou na leitura), volta ao gatilho leve: na volta o painel
  // não reabre sozinho. A conversa fica no sessionStorage.
  if (oculto && pedido) setPedido(false)
  if (oculto) return null

  return (
    <FloatingStack
      ref={refPilha}
      data-slot="chat-global"
      data-arrastando={arrasto.arrastando ? "" : undefined}
      data-afastado={afastado && !aberto ? "" : undefined}
      style={arrasto.estilo}
      {...arrasto.alca}
      onClickCapture={arrasto.onClickCapture}
      // Sobe acima da pilha "Sumário"/"Ouvir" onde ela existe (/mundo, < 1024px).
      className={cn(styles.pilha, arrasto.arrastando && "cursor-grabbing select-none")}
    >
      {aberto && Chat ? (
        <Chat
          gatilho="flutuante"
          sugestoes={sugestoesPara(pathname)}
          persistir={CHAVE}
          gatilhoMovido={!!arrasto.pos}
          aoVoltarAoCanto={arrasto.resetar}
          abertoInicial
        />
      ) : (
        <FloatingButton
          label={ROTULO}
          data-slot="abrir-chat"
          className="touch-none"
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
          <ChatCircleTextIcon aria-hidden="true" />
        </FloatingButton>
      )}
    </FloatingStack>
  )
}
