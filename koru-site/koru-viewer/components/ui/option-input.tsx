"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Estrutura do OptionInput/OptionGroup do @overlens/legacy-components
 * (botão role="option" com selo à esquerda, grupo com contexto de seleção,
 * modo múltiplo). Visual do Korú: pílula areia com fio de tinta (mesma tupla
 * do segmentado); a opção marcada ganha fundo mist-200 e o fio interno de 2px
 * (shadow-marcado), sem mudar a largura (IDV-07). O selo é um círculo de tinta
 * na marcada e areia na outra. Desabilitado: borda tracejada, sem opacidade
 * (IDV-03). Alturas 48px e 44px (A11Y-01). Foco: base (A11Y-03).
 */
const optionInputVariants = cva(
  [
    "press group/option relative flex w-full cursor-pointer select-none items-center rounded-full border border-ink bg-mist-100 text-left text-ink",
    "hover:bg-mist-200",
    "data-[selected]:bg-mist-200 data-[selected]:shadow-marcado",
    "disabled:cursor-not-allowed disabled:border-dashed disabled:hover:bg-mist-100",
  ].join(" "),
  {
    variants: {
      size: {
        padrao: "h-12 gap-3 pl-2 pr-5",
        compacto: "h-11 gap-2 pl-1.5 pr-4",
      },
    },
    defaultVariants: {
      size: "padrao",
    },
  }
)

const optionBadgeVariants = cva(
  "centro-otico flex shrink-0 items-center justify-center rounded-full text-center font-sans text-caption font-semibold leading-none transition-[background-color,color] duration-150 ease-suave",
  {
    variants: {
      size: {
        padrao: "size-8",
        compacto: "size-8",
      },
    },
    defaultVariants: {
      size: "padrao",
    },
  }
)

type OptionInputProps = Omit<React.ComponentProps<"button">, "value"> &
  VariantProps<typeof optionInputVariants> & {
    /** Texto do selo (ex.: "A", "B", "1"). */
    option: string
    selected?: boolean
    value?: string
  }

const OptionGroupContext = React.createContext<{
  selectedSet: Set<string>
  onValueChange?: (value: string) => void
}>({ selectedSet: new Set() })

/** Botão de opção com selo à esquerda: escolha única ou múltipla (quiz, enquete). */
function OptionInput({
  className,
  size = "padrao",
  option,
  selected: selectedProp = false,
  disabled = false,
  value,
  onClick,
  children,
  ...props
}: OptionInputProps) {
  const ctx = React.useContext(OptionGroupContext)
  const key = value ?? option
  const selected = ctx.selectedSet.size > 0 ? ctx.selectedSet.has(key) : selectedProp
  const tamanho = size ?? "padrao"

  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      data-slot="option-input"
      data-selected={selected || undefined}
      data-size={tamanho}
      disabled={disabled}
      className={cn(optionInputVariants({ size: tamanho }), className)}
      onClick={(e) => {
        onClick?.(e)
        ctx.onValueChange?.(key)
      }}
      {...props}
    >
      <span
        data-slot="option-input-badge"
        className={cn(optionBadgeVariants({ size: tamanho }), selected ? "bg-ink text-paper" : "bg-paper text-ink")}
      >
        {option}
      </span>
      <span data-slot="option-input-label" className="centro-otico font-sans text-ui font-medium leading-[1.4]">
        {children}
      </span>
    </button>
  )
}

type OptionGroupProps = React.ComponentProps<"div"> & {
  value?: string | string[]
  onValueChange?: (value: string) => void
  multiple?: boolean
}

/** Contêiner que guarda a seleção de um conjunto de OptionInput (única ou múltipla). */
function OptionGroup({ className, children, value, onValueChange, multiple = false, ...props }: OptionGroupProps) {
  const selectedSet = React.useMemo(() => {
    if (!value) return new Set<string>()
    return new Set(Array.isArray(value) ? value : [value])
  }, [value])

  const ctx = React.useMemo(() => ({ selectedSet, onValueChange }), [selectedSet, onValueChange])

  return (
    <OptionGroupContext.Provider value={ctx}>
      <div
        role="listbox"
        aria-multiselectable={multiple || undefined}
        data-slot="option-group"
        className={cn("flex flex-col gap-2", className)}
        {...props}
      >
        {children}
      </div>
    </OptionGroupContext.Provider>
  )
}

export { optionBadgeVariants, OptionGroup, OptionInput, optionInputVariants }
