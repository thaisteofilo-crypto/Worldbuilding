import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Bloco de título: título + descrição opcional. Estrutura do
 * @overlens/legacy-components/base/heading (Heading, HeadingTitle,
 * HeadingDescription, variantes de tamanho). Trocas: título em Inter Tight
 * 300 (font-display font-light) em caixa normal, no lugar do Outfit em
 * caixa alta; descrição em tinta suave (ink-muted); tamanhos pela escala do
 * Korú. Títulos sem ponto final.
 */
function Heading({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="heading" className={cn("flex flex-col gap-1 pb-2", className)} {...props}>
      {children}
    </div>
  )
}

const headingTitleVariants = cva("font-display font-light text-ink text-balance", {
  variants: {
    size: {
      sm: "text-ui",
      default: "text-obra",
      lg: "text-leitura-secao",
      xl: "text-title",
    },
  },
  defaultVariants: { size: "default" },
})

/** Título em Inter Tight 300. */
function HeadingTitle({
  className,
  size,
  ...props
}: React.ComponentProps<"h2"> & VariantProps<typeof headingTitleVariants>) {
  return <h2 data-slot="heading-title" className={cn(headingTitleVariants({ size }), className)} {...props} />
}

const headingDescriptionVariants = cva("font-sans text-ink-muted text-pretty", {
  variants: {
    size: {
      sm: "text-caption",
      default: "text-ui",
      lg: "text-read",
    },
  },
  defaultVariants: { size: "default" },
})

/** Descrição opcional abaixo do título, em ink-muted. */
function HeadingDescription({
  className,
  size,
  ...props
}: React.ComponentProps<"p"> & VariantProps<typeof headingDescriptionVariants>) {
  return (
    <p data-slot="heading-description" className={cn(headingDescriptionVariants({ size }), className)} {...props} />
  )
}

export { Heading, HeadingDescription, headingDescriptionVariants, HeadingTitle, headingTitleVariants }
