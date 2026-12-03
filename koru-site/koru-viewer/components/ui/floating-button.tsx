"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Botão flutuante: o único botão só com ícone (IDV-04). 48px, sage com fio
 * preto e sombra curta. Fica dentro de <FloatingStack>, que aplica a
 * safe-area e sobe acima do mini-player (--player-h) (MOB-02).
 * No máximo 2 por tela de leitura ("Sumário" e "Ouvir").
 * Desabilitado segue o Button: borda tracejada, sem hover nem encolher,
 * sem opacidade (IDV-03). `data-slot` pode ser trocado por quem chama
 * (ex.: "ouvir" em components/audio/ouvir-botao.tsx, usado nos testes e2e).
 */

interface FloatingButtonProps extends React.ComponentProps<"button"> {
  /** Nome acessível (obrigatório: o botão só tem ícone). */
  label: string
  asChild?: boolean
}

export function FloatingButton({ label, asChild, className, children, type, ...props }: FloatingButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="floating-button"
      aria-label={label}
      title={label}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(
        "inline-flex size-12 shrink-0 items-center justify-center rounded-full",
        "border border-ink bg-mist-100 text-ink shadow-float",
        "press hover:bg-mist-200 aria-expanded:bg-mist-200",
        "disabled:cursor-not-allowed disabled:border-dashed disabled:hover:bg-mist-100",
        "aria-disabled:cursor-not-allowed aria-disabled:border-dashed aria-disabled:hover:bg-mist-100",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

/** Pilha fixa no canto inferior direito, com safe-area e acima do mini-player. */
export function FloatingStack({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="floating-stack"
      className={cn(
        "fixed z-40 flex flex-col items-end gap-2.5",
        "right-[max(18px,env(safe-area-inset-right))]",
        "bottom-[calc(18px+env(safe-area-inset-bottom)+var(--player-h))]",
        className
      )}
      {...props}
    />
  )
}
