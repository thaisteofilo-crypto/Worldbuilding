"use client"

/*
 * Botão de microfone do ditado (use-ditado.ts): alvo de 44px, secundário,
 * sem fundo (no destaque, com contorno fino). Ouvindo: o ícone em tinta
 * cheia e um ponto de destaque pulsando no canto (o pulso para sob
 * prefers-reduced-motion; o ponto fica). Um aria-live sr-only diz
 * "Ouvindo…". Sem suporte no navegador, não renderiza nada.
 */

import { MicrophoneIcon } from "@phosphor-icons/react"

import type { Ditado } from "@/components/conversa/use-ditado"
import { cn } from "@/lib/utils"

export function BotaoDitado({
  ditado,
  destaque = false,
  className,
}: {
  ditado: Ditado
  /** Versão da hero: contorno fino em volta do ícone. */
  destaque?: boolean
  className?: string
}) {
  if (!ditado.suportado) return null
  const { ouvindo } = ditado
  return (
    <>
      <button
        type="button"
        onClick={ditado.alternar}
        aria-pressed={ouvindo}
        aria-label={ouvindo ? "Parar de ouvir" : "Falar a pergunta"}
        title={ouvindo ? "Parar de ouvir" : "Falar a pergunta"}
        className={cn(
          "group/mic relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink",
          className
        )}
      >
        <span
          className={cn(
            "relative inline-flex size-8 items-center justify-center rounded-full text-ink-muted transition-colors group-hover/mic:bg-mist-100 group-hover/mic:text-ink",
            destaque && "size-10 border border-mist-200 group-hover/mic:border-ink/40",
            ouvindo && "bg-mist-100 text-ink",
            ouvindo && destaque && "border-ink"
          )}
        >
          <MicrophoneIcon aria-hidden="true" weight={ouvindo ? "fill" : "regular"} className="size-[18px]" />
          {ouvindo && (
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 size-2 animate-pulse rounded-full bg-destaque motion-reduce:animate-none"
            />
          )}
        </span>
      </button>
      <span aria-live="polite" className="sr-only">
        {ouvindo ? "Ouvindo…" : ""}
      </span>
    </>
  )
}
