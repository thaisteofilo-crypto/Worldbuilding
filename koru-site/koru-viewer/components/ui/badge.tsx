import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Selo de texto (estado editorial, "lido"). Sempre tinta preta sobre papel ou
 * sage, com fio preto: a cor nunca carrega o significado sozinha (A11Y-07).
 * Variantes legadas do shadcn (destructive, success, warning, ghost, link)
 * caem num dos visuais abaixo; a P8 remove os aliases. `primary` (tinta
 * cheia, texto papel) e `info` (areia) vêm do Badge do @overlens/legacy-
 * components, que trouxe a estrutura (data-slot, data-variant, asChild);
 * trocados: cores, mono caixa-alta e raio retangular por Inter e pílula.
 *
 * É selo, não controle: 24px de altura, fora da regra de 44px. Com asChild
 * virando link, quem chama garante o alvo de toque (A11Y-01); o hover só
 * aparece quando o selo é <a> ([a&]:), como no shadcn.
 */
const badgeVariants = cva(
  [
    "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap",
    "centro-otico rounded-full border border-ink px-2.5 font-sans text-caption font-medium",
    "aria-invalid:shadow-marcado",
    "[a&]:transition-colors [a&]:hover:bg-mist-200",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:size-3",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-paper text-ink",
        primary: "bg-ink text-paper [a&]:hover:bg-destaque",
        info: "bg-mist-100 text-ink",
        secondary: "bg-mist-100 text-ink",
        outline: "bg-transparent text-ink",
        destructive: "bg-paper text-ink",
        success: "bg-mist-100 text-ink",
        warning: "bg-mist-100 text-ink",
        ghost: "border-transparent bg-transparent text-ink",
        link: "border-transparent bg-transparent text-ink underline underline-offset-4",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** Texto do selo, obrigatório: a cor nunca carrega o estado sozinha (A11Y-07). */
    children: React.ReactNode
  }) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="badge"
      data-variant={variant ?? "default"}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
