"use client"

import * as React from "react"
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react"
import { Command as CommandPrimitive } from "cmdk"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/*
 * Paleta de comandos (command) sobre cmdk. Estrutura do legacy-components
 * (Command com lista que abre por grid-rows, CommandDialog, Input, List com
 * o conserto de role quando não há resultado, Empty, Group, Separator,
 * Item, Shortcut). Trocas: o diálogo é o de components/ui/dialog (painel
 * papel, foco preso, fundo inert); o campo segue o Input do Korú (48px,
 * fio de tinta, raio 6px); item com 44px em pílula e realce mist-50 na
 * seleção; desabilitado com borda tracejada (IDV-03). Fora de propósito:
 * o Drawer (vaul) no celular, porque o diálogo do Korú já ocupa a largura
 * do celular. O botão "Enviar busca" saiu (a busca é ao vivo); `onClose`
 * mostra um botão de fechar em círculo. A lista abre em 200ms ease-out.
 */

function Command({
  className,
  children,
  suggestions,
  placeholder,
  onClose,
  ...props
}: React.ComponentProps<typeof CommandPrimitive> & {
  placeholder?: string
  /** Itens mostrados enquanto o campo está vazio. */
  suggestions?: React.ReactNode
  onClose?: () => void
}) {
  const [query, setQuery] = React.useState("")
  const hasQuery = query.length > 0
  const showList = hasQuery || !!suggestions
  const listWrapperRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = listWrapperRef.current?.querySelector<HTMLElement>("[cmdk-list]")
    if (!el) return
    if (showList) el.removeAttribute("aria-hidden")
    else el.setAttribute("aria-hidden", "true")
  }, [showList])

  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex w-full flex-col overflow-hidden bg-paper font-sans text-ink", className)}
      shouldFilter
      {...props}
    >
      <CommandInput value={query} onValueChange={setQuery} placeholder={placeholder} onClose={onClose} />
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-base ease-out motion-reduce:transition-none",
          showList ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div ref={listWrapperRef} className="overflow-hidden">
          <CommandList className="max-h-72 overflow-y-auto px-3 pb-3">
            {!hasQuery && suggestions}
            {children}
            {hasQuery && <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>}
          </CommandList>
        </div>
      </div>
    </CommandPrimitive>
  )
}

/** Paleta dentro do diálogo do Korú. Ponto de entrada principal. */
function CommandDialog({
  title = "Buscar",
  description = "Buscar páginas e comandos.",
  children,
  className,
  showCloseButton = false,
  placeholder,
  onClose,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  placeholder?: string
  onClose?: () => void
}) {
  return (
    <Dialog {...props}>
      <DialogContent className={cn("gap-0 overflow-hidden p-0", className)} showCloseButton={showCloseButton}>
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command placeholder={placeholder} onClose={onClose}>
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  placeholder = "Buscar",
  onClose,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & { onClose?: () => void }) {
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 p-3">
      <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-sm border border-ink bg-paper px-3">
        <MagnifyingGlassIcon aria-hidden="true" className="size-5 shrink-0 text-ink-muted" />
        <CommandPrimitive.Input
          data-slot="command-input"
          placeholder={placeholder}
          className={cn(
            "h-full w-full bg-transparent font-sans text-base text-ink placeholder:text-ink-muted",
            "disabled:cursor-not-allowed",
            className
          )}
          {...props}
        />
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="press inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-mist-100"
        >
          <XIcon aria-hidden="true" className="size-5" />
          <span className="sr-only">Fechar busca</span>
        </button>
      )}
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  const ref = React.useRef<HTMLDivElement>(null)

  // O cmdk fixa role="listbox" na lista. Sem nenhum grupo visível ela fica
  // sem option/group filhos (violação de ARIA): troca para "presentation"
  // e devolve o aria-label quando voltar a ter resultado.
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const savedLabel = el.getAttribute("aria-label")
    let applying = false

    const sync = () => {
      if (applying) return
      applying = true
      const hasVisible = el.querySelector("[cmdk-group]:not([hidden])") !== null
      if (hasVisible) {
        el.setAttribute("role", "listbox")
        if (savedLabel) el.setAttribute("aria-label", savedLabel)
      } else {
        el.setAttribute("role", "presentation")
        el.removeAttribute("aria-label")
      }
      applying = false
    }

    sync()
    const observer = new MutationObserver(sync)
    observer.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-disabled", "aria-hidden"],
    })
    return () => observer.disconnect()
  }, [])

  return (
    <CommandPrimitive.List
      ref={ref}
      data-slot="command-list"
      className={cn("scroll-py-1 overflow-hidden", className)}
      {...props}
    />
  )
}

function CommandEmpty(props: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className="py-6 text-center font-sans text-ui text-ink-muted"
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 pt-2 text-ink",
        "[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-sans [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-ink-muted",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("-mx-1 my-2 h-px bg-mist-200", className)}
      {...props}
    />
  )
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex min-h-11 cursor-default select-none items-center gap-2 rounded-full border border-transparent px-4 text-ui",
        "data-[selected=true]:bg-mist-50",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:border-dashed data-[disabled=true]:border-ink-muted data-[disabled=true]:text-ink-muted",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='text-'])]:text-ink-muted",
        className
      )}
      {...props}
    />
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ml-auto hidden font-sans text-caption tracking-widest text-ink-muted sm:inline", className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
