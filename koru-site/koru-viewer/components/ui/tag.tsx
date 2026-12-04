import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

/*
 * Etiqueta com remoção opcional (filtros, categorias, valores escolhidos).
 * Estrutura do Tag do @overlens/legacy-components (asChild com Slottable,
 * onDismiss, disabled, size default|sm); trocados: pílula areia com fio de
 * tinta no lugar do retângulo cinza em mono caixa-alta; hover só quando é
 * link ou botão ([a&], [button&]); desabilitado com borda tracejada, sem
 * opacidade (IDV-03).
 *
 * O botão de remover tem 20px visíveis e área de toque de 44px por um
 * pseudo-elemento (A11Y-01), sem aumentar a etiqueta. O texto de
 * acessibilidade é "Remover" e pode ser trocado por `rotuloRemover`.
 */
const tagVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap",
    "centro-otico rounded-full border border-ink bg-mist-100 font-sans font-medium text-ink",
    "[a&]:transition-colors [a&]:hover:bg-mist-200 [button&]:transition-colors [button&]:hover:bg-mist-200",
    "data-disabled:cursor-not-allowed data-disabled:border-dashed data-disabled:hover:bg-mist-100",
  ].join(" "),
  {
    variants: {
      size: {
        default: "h-7 px-3 text-caption",
        sm: "h-6 px-2.5 text-caption",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function Tag({
  className,
  size = "default",
  disabled = false,
  asChild = false,
  onDismiss,
  rotuloRemover = "Remover",
  children,
  ...props
}: Omit<React.ComponentProps<"span">, "disabled"> &
  VariantProps<typeof tagVariants> & {
    disabled?: boolean
    asChild?: boolean
    /** Mostra o botão de remover e chama esta função ao ativá-lo. */
    onDismiss?: () => void
    /** Texto lido pelo leitor de tela no botão de remover. */
    rotuloRemover?: string
  }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="tag"
      data-size={size}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
      className={cn(tagVariants({ size }), className)}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {onDismiss ? (
        <button
          type="button"
          data-slot="tag-dismiss"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation()
            onDismiss()
          }}
          className="relative -mr-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-mist-200 disabled:cursor-not-allowed after:absolute after:-inset-3 after:content-['']"
        >
          <XIcon className="size-3.5" aria-hidden weight="bold" />
          <span className="sr-only">{rotuloRemover}</span>
        </button>
      ) : null}
    </Comp>
  )
}

export { Tag, tagVariants }
