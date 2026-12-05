"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Variantes: primary, secondary e segmented (abaixo), mais ghost, outline,
 * destructive e link. Tamanhos lg, md, sm, icon e icon-sm.
 * Os três tipos base:
 * - primary: pílula sólida de tinta, uma por viewport; no hover vai para a cor
 *   de destaque e sobe (--hover-lift, só com mouse).
 * - secondary: pílula preenchida (fundo sutil; fio de 1px se o tema define
 *   --color-border-control); hover escurece o
 *   fundo. O fundo inverte conforme o que está atrás (--button-secondary-bg,
 *   tokens/components/actions-forms.css), para não sumir sobre superfície.
 * - segmented: pílula de superfície com fio; opção de um seletor
 *   (ver segmented-control.tsx). Marcada (aria-checked/pressed) ganha fundo
 *   ativo e o fio interno, sem mudar de largura.
 * Todo botão é redondo (pílula ou círculo), nunca retangular. Alvo de toque
 * ≥ 44px em todas as variantes e tamanhos.
 *
 * `loading` (ou um onClick que devolve Promise) deixa o botão em aria-busy na
 * hora e ignora cliques repetidos. Desabilitado: opacidade reduzida (os cheios
 * passam a fundo neutro), sem tracejado. Com `asChild` (link, rota) o estado vai por aria-* e data-disabled.
 *
 * Como usar com link: <Button asChild><a href="/ir">Ir</a></Button>. O mesmo
 * vale para o Link do roteador do projeto.
 */
const baseVariants = cva(
  [
    "press focus-ring optical-center relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap",
    "font-sans text-ui font-medium leading-none",
    "disabled:cursor-not-allowed aria-disabled:cursor-not-allowed aria-busy:cursor-progress",
    // asChild desabilitado (link): sem `:disabled`, o estado vem de data-disabled.
    "data-disabled:pointer-events-none",
    "disabled:opacity-(--button-disabled-opacity) data-disabled:opacity-(--button-disabled-opacity)",
    "disabled:hover:translate-y-0 disabled:hover:shadow-none",
    "aria-invalid:shadow-inset-selected",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: [
          "rounded-pill border border-transparent bg-primary text-primary-foreground",
          "hover:translate-y-(--hover-lift) hover:bg-primary-hover",
          "disabled:border-transparent disabled:bg-surface-active disabled:text-foreground disabled:hover:bg-surface-active",
          "data-disabled:bg-surface-active data-disabled:text-foreground",
          "aria-busy:hover:translate-y-0",
        ].join(" "),
        secondary: [
          "rounded-pill border border-(--button-secondary-border) bg-(--button-secondary-bg) text-secondary-foreground",
          "hover:bg-(--button-secondary-bg-hover) aria-expanded:bg-(--button-secondary-bg-hover)",
          "disabled:hover:bg-(--button-secondary-bg)",
        ].join(" "),
        segmented: [
          "rounded-pill border border-border bg-surface text-foreground",
          "hover:bg-surface-active",
          "aria-checked:bg-surface-active aria-checked:shadow-inset-selected",
          "aria-pressed:bg-surface-active aria-pressed:shadow-inset-selected",
          "aria-expanded:bg-surface-active",
          "disabled:hover:bg-surface",
        ].join(" "),
        ghost: [
          "rounded-pill border border-transparent bg-transparent text-foreground",
          "hover:bg-surface-hover aria-expanded:bg-surface-hover",
          "disabled:hover:bg-transparent",
        ].join(" "),
        outline: [
          "rounded-pill border border-border bg-transparent text-foreground",
          "hover:bg-surface-hover aria-expanded:bg-surface-hover",
          "disabled:hover:bg-transparent",
        ].join(" "),
        destructive: [
          "rounded-pill border border-transparent bg-destructive text-destructive-foreground",
          "hover:shadow-raised",
          "disabled:border-transparent disabled:bg-surface-active disabled:text-foreground",
          "data-disabled:bg-surface-active data-disabled:text-foreground",
        ].join(" "),
        // Texto com sublinhado: sem altura fixa, só o alvo de toque mínimo.
        link: [
          "min-h-(--touch-target) rounded-control border border-transparent bg-transparent px-1 text-foreground underline underline-offset-4",
          "hover:text-primary-hover",
          "disabled:no-underline data-disabled:no-underline",
        ].join(" "),
      },
      size: {
        lg: "h-(--button-height-lg) px-(--button-padding-x-lg)",
        md: "h-(--button-height-md) px-(--button-padding-x-md)",
        sm: "h-(--button-height-sm) px-(--button-padding-x-sm)",
        icon: "size-(--button-size-icon) p-0",
        // Visual menor; o alvo de toque de 44px vem do pseudo-elemento.
        "icon-sm":
          "size-(--button-size-icon-sm) p-0 before:absolute before:left-1/2 before:top-1/2 before:size-(--touch-target) before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

/** Classes do botão; `link` ignora altura e padding do tamanho. */
function buttonVariants(options?: Parameters<typeof baseVariants>[0]) {
  const classes = baseVariants(options)
  return options?.variant === "link" ? cn(classes, "h-auto px-1") : classes
}

type ButtonVariant = "primary" | "secondary" | "segmented" | "ghost" | "outline" | "destructive" | "link"
type ButtonSize = "lg" | "md" | "sm" | "icon" | "icon-sm"

interface ButtonProps extends Omit<React.ComponentProps<"button">, "onClick"> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Renderiza o filho (link, rota) com a aparência do botão. */
  asChild?: boolean
  /** Estado de carregamento controlado por fora. */
  loading?: boolean
  /** Se devolver uma Promise, o botão fica ocupado até ela terminar. */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
}

/*
 * Centro óptico (`optical-center`, tokens/base.css): o texto solto do rótulo
 * vai para um <span> filho direto, que apara a caixa no cap e na base
 * (text-box) e fica centrado pela flexbox. Textos e números seguidos viram
 * um span só; espaço em branco sozinho fica como está (a flexbox o ignora).
 */
function flatten(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) =>
    React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment
      ? flatten(child.props.children)
      : [child]
  )
}

function wrapLabel(children: React.ReactNode): React.ReactNode {
  const list = flatten(children)
  if (!list.some((child) => typeof child === "string" || typeof child === "number")) return children
  const out: React.ReactNode[] = []
  let text: (string | number)[] = []
  const flush = () => {
    if (text.length === 0) return
    const joined = text.join("")
    out.push(
      joined.trim() ? (
        <span key={`label-${out.length}`} data-slot="button-label">
          {joined}
        </span>
      ) : (
        joined
      )
    )
    text = []
  }
  for (const child of list) {
    if (typeof child === "string" || typeof child === "number") text.push(child)
    else {
      flush()
      // Chaves de fragmentos achatados podem repetir: a posição vira a chave.
      out.push(React.isValidElement(child) ? React.cloneElement(child, { key: `child-${out.length}` }) : child)
    }
  }
  flush()
  return out
}

function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  loading,
  disabled,
  onClick,
  children,
  type,
  ...props
}: ButtonProps) {
  const [pending, setPending] = React.useState(false)
  const busy = Boolean(loading || pending)
  const classes = cn(buttonVariants({ variant, size }), className)

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    // Ocupado, ou link (asChild) desabilitado: o clique não chega a ninguém.
    if (busy || (asChild && disabled)) {
      event.preventDefault()
      return
    }
    const result = onClick?.(event)
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setPending(true)
      ;(result as Promise<unknown>).finally(() => setPending(false))
    }
  }

  if (asChild) {
    // O filho (ex.: <a>) não tem `disabled` nem lugar para os pontos de
    // ocupado: o estado vai por aria-* e o clique é barrado em handleClick.
    const blocked = Boolean(disabled || busy)
    return (
      <Slot.Root
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={classes}
        aria-busy={busy || undefined}
        aria-disabled={blocked || undefined}
        data-disabled={disabled ? "" : undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={handleClick as unknown as React.MouseEventHandler<HTMLElement>}
        {...(props as React.ComponentProps<"span">)}
      >
        {React.isValidElement<{ children?: React.ReactNode }>(children)
          ? React.cloneElement(children, undefined, wrapLabel(children.props.children))
          : children}
      </Slot.Root>
    )
  }

  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={type ?? "button"}
      className={classes}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={handleClick}
      {...props}
    >
      {busy && <BusyDots />}
      {/* Só ícone e ocupado: os pontos tomam o círculo; o filho continua no
          DOM (nome acessível em sr-only, se houver). */}
      {busy && (size === "icon" || size === "icon-sm") ? <span className="sr-only">{children}</span> : wrapLabel(children)}
    </button>
  )
}

/** Indicador de ocupado: 3 pontos que piscam por opacidade (sem deslocamento). */
function BusyDots() {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      <span className="size-1.5 animate-pulse rounded-pill bg-current" />
      <span className="size-1.5 animate-pulse rounded-pill bg-current [animation-delay:150ms]" />
      <span className="size-1.5 animate-pulse rounded-pill bg-current [animation-delay:300ms]" />
    </span>
  )
}

export { Button, buttonVariants }
export type { ButtonProps, ButtonSize, ButtonVariant }
