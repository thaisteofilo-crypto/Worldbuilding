import * as React from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Estrutura do NativeSelect do @overlens/legacy-components (invólucro + select
 * nativo + ícone, Option e OptGroup, data-slot). Visual do Korú: mesma tupla
 * do Input (fio de tinta, raio 6px, papel, 16px sem zoom no iOS); erro por
 * aria-invalid com a sombra marcada; desabilitado com borda tracejada e
 * fundo areia, sem opacidade (IDV-03). Alturas 48px (padrao) e 44px
 * (compacto, A11Y-01). Foco: contorno de 2px da camada base (A11Y-03).
 */
const nativeSelectVariants = cva(
  [
    "w-full cursor-pointer appearance-none rounded-sm border border-ink bg-paper py-0 pl-3 pr-10 font-sans text-base text-ink",
    "transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
    "hover:bg-mist-50",
    "aria-invalid:border-destaque aria-invalid:shadow-erro",
    "disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist-100 disabled:hover:bg-mist-100",
  ].join(" "),
  {
    variants: {
      size: {
        padrao: "h-12",
        compacto: "h-11",
      },
    },
    defaultVariants: {
      size: "padrao",
    },
  }
)

/** Seletor nativo do navegador com o visual dos campos do Korú. */
function NativeSelect({
  className,
  size,
  ...props
}: Omit<React.ComponentProps<"select">, "size"> & VariantProps<typeof nativeSelectVariants>) {
  return (
    <div className="group/native-select relative w-full" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        data-size={size ?? "padrao"}
        className={cn(nativeSelectVariants({ size }), className)}
        {...props}
      />
      <CaretDownIcon
        aria-hidden="true"
        weight="bold"
        data-slot="native-select-icon"
        className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 select-none text-ink group-has-[select:disabled]/native-select:text-ink-muted"
      />
    </div>
  )
}

/** Opção individual de um NativeSelect. */
function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" className={cn("bg-paper text-ink", className)} {...props} />
}

/** Grupo de opções com rótulo. */
function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" className={cn("bg-paper font-medium text-ink", className)} {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption, nativeSelectVariants }
