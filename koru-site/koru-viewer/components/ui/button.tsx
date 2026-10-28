"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Três tipos de botão e nenhum outro (IDV-04):
 * - primaria: pílula preta sólida, uma por viewport (h-12).
 * - secundaria: pílula sage #EDF0E9 com fio preto; hover → #D2DDD2.
 * - segmentado: sage #EDF0E9, raio 6px e fio preto (mesma tupla do botão
 *   Menu); opção de um seletor (ver components/ui/segmented.tsx). Não há
 *   variante papel/6px (IDV-04, rodada 3).
 * O botão flutuante (só ícone) mora em components/ui/floating-button.tsx.
 *
 * Alvo de toque ≥ 44px em todas as variantes e tamanhos (A11Y-01).
 * Carregamento (HEU-01): `carregando` ou um onClick que devolve Promise
 * deixa o botão em aria-busy na hora e ignora cliques repetidos.
 */
const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap",
    "font-sans text-ui font-medium leading-none",
    "transition-[transform,background-color,box-shadow] duration-150 ease-[ease]",
    "disabled:cursor-not-allowed aria-disabled:cursor-not-allowed aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        primaria: [
          "rounded-full bg-ink text-paper",
          "hover:-translate-y-[5px]",
          "disabled:border disabled:border-dashed disabled:border-ink disabled:bg-mist-100 disabled:text-ink disabled:hover:translate-y-0",
        ].join(" "),
        secundaria: [
          "rounded-full border border-ink bg-mist-100 text-ink",
          "hover:bg-mist-200 aria-expanded:bg-mist-200",
          "disabled:border-dashed disabled:hover:bg-mist-100",
        ].join(" "),
        segmentado: [
          "rounded-sm border border-ink bg-mist-100 text-ink",
          "hover:bg-mist-200",
          "aria-checked:bg-mist-200 aria-checked:font-bold aria-pressed:bg-mist-200 aria-pressed:font-bold",
          "disabled:border-dashed",
        ].join(" "),
      },
      size: {
        padrao: "h-12 px-[19px]",
        compacto: "h-11 px-4",
        icone: "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primaria",
      size: "padrao",
    },
  }
)

type VarianteBotao = "primaria" | "secundaria" | "segmentado"
type TamanhoBotao = "padrao" | "compacto" | "icone"

/**
 * Nomes antigos do shadcn ainda usados por telas da onda 1 (admin).
 * Viram uma das 3 variantes; a P8 remove os aliases.
 * @deprecated use "primaria" | "secundaria" | "segmentado".
 */
type VarianteLegada = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
/** @deprecated use "padrao" | "compacto" | "icone". */
type TamanhoLegado = "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"

const VARIANTE_LEGADA: Record<VarianteLegada, VarianteBotao> = {
  default: "primaria",
  destructive: "primaria",
  outline: "secundaria",
  secondary: "secundaria",
  ghost: "secundaria",
  link: "secundaria",
}
const TAMANHO_LEGADO: Record<TamanhoLegado, TamanhoBotao> = {
  default: "padrao",
  lg: "padrao",
  xs: "compacto",
  sm: "compacto",
  icon: "icone",
  "icon-xs": "icone",
  "icon-sm": "icone",
  "icon-lg": "icone",
}

function resolverVariante(v: VarianteBotao | VarianteLegada | null | undefined): VarianteBotao {
  if (!v) return "primaria"
  return (VARIANTE_LEGADA as Record<string, VarianteBotao>)[v] ?? (v as VarianteBotao)
}
function resolverTamanho(s: TamanhoBotao | TamanhoLegado | null | undefined): TamanhoBotao {
  if (!s) return "padrao"
  return (TAMANHO_LEGADO as Record<string, TamanhoBotao>)[s] ?? (s as TamanhoBotao)
}

interface ButtonProps
  extends Omit<React.ComponentProps<"button">, "onClick">,
    Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> {
  variant?: VarianteBotao | VarianteLegada
  size?: TamanhoBotao | TamanhoLegado
  /** Renderiza o filho (ex.: <Link>) com a aparência do botão. */
  asChild?: boolean
  /** Estado de carregamento controlado por fora. */
  carregando?: boolean
  /** Se devolver uma Promise, o botão fica ocupado até ela terminar. */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  carregando,
  disabled,
  onClick,
  children,
  type,
  ...props
}: ButtonProps) {
  const [pendente, setPendente] = React.useState(false)
  const ocupado = Boolean(carregando || pendente)
  const classes = cn(
    buttonVariants({ variant: resolverVariante(variant), size: resolverTamanho(size) }),
    className
  )

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...(props as React.ComponentProps<"span">)}>
        {children}
      </Slot.Root>
    )
  }

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    if (ocupado) {
      event.preventDefault()
      return
    }
    const resultado = onClick?.(event)
    if (resultado && typeof (resultado as Promise<unknown>).then === "function") {
      setPendente(true)
      ;(resultado as Promise<unknown>).finally(() => setPendente(false))
    }
  }

  return (
    <button
      data-slot="button"
      type={type ?? "button"}
      className={classes}
      disabled={disabled}
      aria-busy={ocupado || undefined}
      aria-disabled={ocupado || undefined}
      onClick={handleClick}
      {...props}
    >
      {ocupado && <Ocupado />}
      {children}
    </button>
  )
}

/** Indicador de ocupado: 3 pontos que piscam por opacidade (sem deslocamento). */
function Ocupado() {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      <span className="size-1.5 animate-pulse rounded-full bg-current" />
      <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:150ms]" />
      <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:300ms]" />
    </span>
  )
}

export { Button, buttonVariants }
