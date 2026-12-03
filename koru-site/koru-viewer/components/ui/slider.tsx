"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Controle deslizante sobre Radix (uma ou várias alças, horizontal/vertical).
 * Estrutura do legacy (base/slider.tsx). Trocas: trilho mist-200 com a faixa
 * ink, alça paper com fio de tinta de 24px dentro de um alvo de 44px (before).
 * Realce de hover/arraste por sombra suave (shadow-pill), sem anel do shadcn:
 * o foco é o contorno da base (A11Y-03). Desabilitado: alça tracejada, trilho
 * mist-100, sem opacidade (IDV-03).
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const _values = Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex min-h-11 w-full touch-none select-none items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:min-w-11 data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-mist-200 data-[disabled]:bg-mist-100 data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-ink data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={_values.length > 1 ? `${ariaLabel ?? "Valor"}, alça ${index + 1}` : ariaLabel}
          className={cn(
            "relative block size-6 shrink-0 cursor-pointer rounded-full border border-ink bg-paper",
            "transition-[box-shadow] duration-fast ease-suave hover:shadow-pill active:shadow-pill",
            // Alvo de toque de 44px.
            "before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
            "data-[disabled]:cursor-not-allowed data-[disabled]:border-dashed data-[disabled]:shadow-none"
          )}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
