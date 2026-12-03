"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/*
 * Estrutura do InputGroup do @overlens/legacy-components (contêiner, addons
 * inline/block, botão, texto, input e textarea como controle do grupo).
 * Visual do Korú: o contêiner leva o fio de tinta e o raio 6px do Input; os
 * controles internos ficam sem borda. O foco por teclado desenha o contorno
 * de 2px (A11Y-03) no contêiner, não no controle; aria-invalid de dentro vira
 * fio e sombra de erro; desabilitado de dentro vira borda tracejada e fundo
 * areia, sem opacidade (IDV-03). O botão do addon é o Button do Korú (pílula,
 * ≥ 44px). Os controles são <input>/<textarea> próprios, sem a mensagem de
 * erro do Input: use FieldError (field.tsx) abaixo do grupo.
 */
const inputGroupVariants = cva(
  [
    "group/input-group relative flex w-full min-w-0 items-center rounded-sm border border-ink bg-paper font-sans text-base text-ink",
    "transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
    "has-[>textarea]:h-auto",
    "has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-2 has-[[data-slot=input-group-control]:focus-visible]:outline-ink",
    "has-[[data-slot=input-group-control][aria-invalid=true]]:border-destaque has-[[data-slot=input-group-control][aria-invalid=true]]:shadow-erro",
    "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:border-dashed has-[[data-slot=input-group-control]:disabled]:bg-mist-100",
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

/** Contêiner composto: um controle (input/textarea) com addons de ícone, texto ou botão. */
function InputGroup({ className, size, ...props }: React.ComponentProps<"div"> & VariantProps<typeof inputGroupVariants>) {
  return (
    <div
      data-slot="input-group"
      data-size={size ?? "padrao"}
      role="group"
      className={cn(
        inputGroupVariants({ size }),
        "has-[>[data-align=inline-start]]:[&>input]:pl-2",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  [
    "flex h-auto cursor-text select-none items-center justify-center gap-2 py-1.5 font-sans text-ui font-medium text-ink-muted",
    "[&>svg:not([class*='size-'])]:size-4",
    "group-has-[[data-slot=input-group-control]:disabled]/input-group:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 has-[>button]:-ml-1.5",
        "inline-end": "order-last pr-3 has-[>button]:-mr-1.5",
        "block-start": "order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5",
        "block-end": "order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

/** Faixa de addon antes ou depois do controle (inline) ou acima/abaixo dele (block). Clicar nela foca o controle. */
function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return
        e.currentTarget.parentElement?.querySelector<HTMLElement>("[data-slot=input-group-control]")?.focus()
      }}
      {...props}
    />
  )
}

/** Botão do Korú para dentro de um addon (pílula, alvo ≥ 44px). `sm` é o compacto; `icone` é o círculo. */
function InputGroupButton({
  className,
  type = "button",
  variant = "secundaria",
  size = "sm",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> & { size?: "sm" | "icone" }) {
  return <Button type={type} variant={variant} size={size === "icone" ? "icone" : "compacto"} className={className} {...props} />
}

/** Texto ou ícone estático dentro de um addon. */
function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn("flex items-center gap-2 font-sans text-ui text-ink-muted [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    />
  )
}

/** Input que vive dentro do InputGroup: sem borda, sem fundo, sem contorno próprio. */
function InputGroupInput({ className, ...props }: Omit<React.ComponentProps<"input">, "size">) {
  return (
    <input
      data-slot="input-group-control"
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent px-3 font-sans text-base text-ink focus-visible:outline-none placeholder:text-ink-muted disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

/** Textarea que vive dentro do InputGroup. */
function InputGroupTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        "min-h-28 w-full min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 font-sans text-base text-ink focus-visible:outline-none placeholder:text-ink-muted disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea, inputGroupVariants }
