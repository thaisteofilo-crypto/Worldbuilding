import * as React from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Seletor nativo do navegador: invólucro + select + ícone, Option e OptGroup.
 * Mesma tupla do Input (fio, raio de controle, fundo, 16px sem zoom no iOS);
 * erro por aria-invalid com a sombra de erro; desabilitado com borda
 * tracejada e fundo de superfície, sem opacidade. Alturas 48px (md) e 44px
 * (sm).
 */
const nativeSelectVariants = cva(
  [
    "field-surface focus-ring w-full cursor-pointer appearance-none rounded-(--field-radius) py-0 pl-4 pr-10 font-sans text-(length:--field-font-size) text-foreground",
    "hover:bg-surface-hover",
    "disabled:text-muted-foreground",
  ].join(" "),
  {
    variants: {
      size: {
        md: "h-(--field-height-md)",
        sm: "h-(--field-height-sm)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
)

/** Seletor nativo do navegador com o visual dos campos. */
function NativeSelect({
  className,
  size = "md",
  ...props
}: Omit<React.ComponentProps<"select">, "size"> & VariantProps<typeof nativeSelectVariants>) {
  return (
    <div className="group/native-select relative w-full" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        data-size={size}
        className={cn(nativeSelectVariants({ size }), className)}
        {...props}
      />
      <CaretDownIcon
        aria-hidden="true"
        weight="bold"
        data-slot="native-select-icon"
        className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 select-none text-foreground group-has-[select:disabled]/native-select:text-muted-foreground"
      />
    </div>
  )
}

/** Opção individual de um NativeSelect. */
function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" className={cn("bg-background text-foreground", className)} {...props} />
}

/** Grupo de opções com rótulo. */
function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">) {
  return (
    <optgroup data-slot="native-select-optgroup" className={cn("bg-background font-medium text-foreground", className)} {...props} />
  )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption, nativeSelectVariants }
