import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { SOFT_STATE_CLASSES, TONE_CLASSES, type PillTone } from "@/components/ui/state-pill"
import { cn } from "@/lib/utils"

/*
 * Selo de texto (estado editorial, "lido"). Pílula sem fio, separada pelo
 * fundo; a cor nunca carrega o significado sozinha, o texto diz o estado.
 * Variantes de estado: neutral, info, success, warning, danger. `solid` enche
 * o selo com a cor forte do estado (neutral usa a cor de ação). `tone` dá uma
 * cor decorativa (categorias) e, quando presente, vence `variant` e `solid`.
 *
 * É selo, não controle: 24px de altura, fora da regra de 44px. Com asChild
 * virando link, quem chama garante o alvo de toque; o hover só aparece
 * quando o selo é <a> ([a&]).
 */
const badgeVariants = cva(
  [
    "inline-flex h-(--badge-height) w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap",
    "rounded-pill border px-2.5 font-sans text-caption font-medium",
    "aria-invalid:shadow-inset-selected",
    "[a&]:transition-[color,background-color,filter] [a&]:duration-fast",
    "[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        neutral: "border-transparent bg-surface text-foreground",
        ...SOFT_STATE_CLASSES,
      },
      tone: TONE_CLASSES,
      solid: {
        true: "",
        false: "[a&]:hover:brightness-95",
      },
    },
    compoundVariants: [
      { variant: "neutral", solid: true, class: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary-hover" },
      { variant: "info", solid: true, class: "border-transparent bg-info text-info-foreground [a&]:hover:bg-info" },
      { variant: "success", solid: true, class: "border-transparent bg-success text-success-foreground [a&]:hover:bg-success" },
      { variant: "warning", solid: true, class: "border-transparent bg-warning text-warning-foreground [a&]:hover:bg-warning" },
      { variant: "danger", solid: true, class: "border-transparent bg-danger text-danger-foreground [a&]:hover:bg-danger" },
    ],
    defaultVariants: { variant: "neutral", solid: false },
  }
)

type BadgeProps = Omit<React.ComponentProps<"span">, "children"> &
  Omit<VariantProps<typeof badgeVariants>, "solid"> & {
    asChild?: boolean
    /** Cor decorativa sem significado de estado. Quando presente, vence `variant` e `solid`. */
    tone?: PillTone
    /** Enche o selo com a cor forte do estado. */
    solid?: boolean
    /** Texto do selo, obrigatório: a cor nunca carrega o estado sozinha. */
    children: React.ReactNode
  }

function Badge({ className, variant = "neutral", tone, solid = false, asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="badge"
      data-variant={tone ? undefined : (variant ?? "neutral")}
      data-tone={tone}
      data-solid={(!tone && solid) || undefined}
      className={cn(badgeVariants(tone ? { variant: null, tone, solid: false } : { variant, solid }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
export type { BadgeProps }
