import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

/*
 * Estrutura do ButtonGroup do @overlens/legacy-components (grupo, texto e
 * separador, orientação horizontal/vertical, data-slot). Visual do Korú:
 * só as pontas do conjunto ficam redondas (pílula inteira); os botões do
 * meio perdem o raio e dividem o fio de 1px da tinta (-ml-px / -mt-px).
 * Alvo de toque dos filhos continua ≥ 44px. Na horizontal os filhos perdem a
 * altura fixa (h-12/h-11/size-11) e o flex os estica à mesma altura; sem isso
 * um botão h-12 ao lado de um size-11 deixa as pontas desalinhadas.
 * Passe aria-label no grupo para o leitor de tela anunciar o conjunto.
 */
const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch [&>*]:relative [&>*]:hover:z-10 [&>*]:focus-visible:z-10",
    "[&>input]:flex-1",
    "has-[>[data-slot=button-group]]:gap-2",
  ].join(" "),
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*]:h-auto [&>*]:min-h-11 [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:-ml-px [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:-mt-px [&>*:not(:last-child)]:rounded-b-none",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

/** Junta botões relacionados num conjunto de fio compartilhado. */
function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation ?? "horizontal"}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

/** Segmento estático (texto ou ícone) dentro de um ButtonGroup: mesma tupla do botão secundário, sem ação. */
function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"
  return (
    <Comp
      data-slot="button-group-text"
      className={cn(
        "centro-otico flex min-h-11 items-center gap-2 rounded-full border border-ink bg-mist-100 px-4 font-sans text-ui font-medium text-ink",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

/** Fio entre botões do grupo (some da árvore de acessibilidade). */
function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn("relative m-0 self-stretch data-[orientation=vertical]:h-auto", className)}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants }
