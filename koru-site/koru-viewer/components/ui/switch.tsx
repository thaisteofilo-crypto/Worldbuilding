"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Interruptor liga/desliga sobre Radix. Estrutura do legacy (base/switch.tsx):
 * Switch (size default|sm) + Thumb. Trocas: trilho mist-200 com fio de tinta,
 * ligado vira ink com bolinha paper; trilho de 28x48/20x36 dentro de um alvo
 * de 44px de altura (before). Movimento do botão em 150ms ease-out, sem
 * transition-all; sob reduced-motion, sem deslocamento animado. Sem anel de
 * foco (contorno da base, A11Y-03). Desabilitado: borda tracejada.
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { size?: "sm" | "default" }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-ink",
        "transition-[background-color] duration-fast ease-suave",
        "data-[state=checked]:bg-ink data-[state=unchecked]:bg-mist-200",
        // Alvo de toque de 44px.
        "before:absolute before:left-1/2 before:top-1/2 before:h-11 before:min-w-11 before:w-full before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
        "aria-invalid:border-destaque aria-invalid:shadow-erro",
        "disabled:cursor-not-allowed disabled:border-dashed disabled:data-[state=checked]:bg-mist-100 disabled:data-[state=unchecked]:bg-mist-100",
        "data-[size=default]:h-7 data-[size=default]:w-12 data-[size=sm]:h-5 data-[size=sm]:w-9",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full transition-transform duration-fast ease-out motion-reduce:transition-none",
          "group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-3.5",
          "data-[state=checked]:bg-paper data-[state=unchecked]:bg-ink",
          "group-data-[size=default]/switch:data-[state=checked]:translate-x-[22px] group-data-[size=sm]/switch:data-[state=checked]:translate-x-[16px]",
          "data-[state=unchecked]:translate-x-0.5",
          "group-disabled/switch:data-[state=checked]:bg-ink"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
