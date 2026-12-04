"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowUpIcon, CaretDownIcon, CheckIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

/*
 * Seleção em lista sobre Radix Select. Estrutura do legacy (base/select.tsx):
 * Select, Group, Value, Trigger (variant default|pill, size lg|md|default|sm|xs),
 * Content, Label, Item, Separator, ScrollUp/DownButton. Trocas para o Korú:
 * gatilho em pílula com fio de tinta (como os botões), altura ≥ 44px, painel
 * papel de 12px com fio e sombra de sheet, item marcado em mist-200 com fio
 * interno (shadow-marcado, igual ao segmentado), movimento pelo
 * data-koru-menu (200ms ease-out, só fade sob reduced-motion). Sem anel de
 * foco do shadcn: o contorno de 2px vem da base (A11Y-03). Desabilitado:
 * borda tracejada, sem opacidade (IDV-03). aria-invalid: fio interno de 2px.
 */
const selectTriggerVariants = cva(
  [
    "press centro-otico flex cursor-pointer select-none items-center justify-between gap-2 whitespace-nowrap rounded-full border border-ink bg-paper font-sans font-medium text-ink",
    "transition-[background-color,box-shadow,border-color] duration-fast ease-suave",
    "hover:bg-mist-50 data-[state=open]:bg-mist-100",
    "data-[placeholder]:text-ink-muted",
    "aria-invalid:border-destaque aria-invalid:shadow-erro",
    "disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist-100 disabled:hover:bg-mist-100",
    "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "w-full",
        pill: "w-auto",
      },
      size: {
        lg: "h-16 px-5 text-obra",
        md: "h-14 px-5 text-ui",
        default: "h-12 px-4 text-ui",
        sm: "h-11 px-4 text-ui",
        xs: "h-11 px-3 text-caption",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & VariantProps<typeof selectTriggerVariants>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      data-variant={variant}
      className={cn(selectTriggerVariants({ variant, size }), className)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <CaretDownIcon aria-hidden="true" weight="bold" className="text-ink-muted" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "popper",
  side = "bottom",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  sideOffset?: number
}) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-koru-menu=""
        className={cn(
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-32 origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border border-ink bg-paper text-ink shadow-sheet",
          className
        )}
        position={position}
        side={side}
        sideOffset={sideOffset}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-1",
            position === "popper" && "w-full min-w-(--radix-select-trigger-width) scroll-my-1"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-3 py-1.5 font-sans text-caption font-medium uppercase tracking-wide text-ink-muted", className)}
      {...props}
    />
  )
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-11 w-full cursor-pointer select-none items-center gap-2 rounded-full py-2 pl-4 pr-10 font-sans text-ui text-ink",
        "transition-[background-color,box-shadow] duration-fast ease-suave",
        "data-highlighted:bg-mist-50 data-[state=checked]:bg-mist-200 data-[state=checked]:shadow-marcado",
        "data-[disabled]:cursor-not-allowed data-[disabled]:border data-[disabled]:border-dashed data-[disabled]:border-ink data-[disabled]:pointer-events-none",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    >
      <span data-slot="select-item-indicator" className="absolute right-4 flex size-5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" weight="bold" className="size-5" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-mist-200", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-1 text-ink-muted", className)}
      {...props}
    >
      <ArrowUpIcon aria-hidden="true" className="size-5" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-1 text-ink-muted", className)}
      {...props}
    >
      <CaretDownIcon aria-hidden="true" weight="bold" className="size-5" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  selectTriggerVariants,
  SelectValue,
}
