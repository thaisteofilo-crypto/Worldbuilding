"use client"

import * as React from "react"
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react"
import { Command as CommandPrimitive, useCommandState } from "cmdk"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { OVERLAY_CLOSE } from "@/components/ui/overlay-panel"

/*
 * Paleta de comandos sobre cmdk: lista que abre por grid-rows, CommandDialog,
 * Input, List com o conserto de role quando não há resultado, Empty, Group,
 * Separator, Item e Shortcut. O diálogo é o Dialog do sistema (painel, foco
 * preso, fundo inert); o campo é um quadro de 48px com fio e raio de
 * controle; item com 44px em pílula e realce na seleção; desabilitado com
 * borda tracejada. A busca é ao vivo (sem botão de enviar); `onClose` mostra
 * um botão de fechar em círculo.
 */

type CommandProps = React.ComponentProps<typeof CommandPrimitive> & {
  placeholder?: string
  /** Itens mostrados enquanto o campo está vazio. */
  suggestions?: React.ReactNode
  /** Mostra o botão de fechar ao lado do campo. */
  onClose?: () => void
  /** Texto de "sem resultado"; padrão vem de useLabels().noResults. */
  emptyLabel?: string
  /** Nome acessível do botão de fechar; padrão vem de useLabels().closeSearch. */
  closeLabel?: string
}

function Command({
  className,
  children,
  suggestions,
  placeholder,
  onClose,
  emptyLabel,
  closeLabel,
  ...props
}: CommandProps) {
  const labels = useLabels()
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
      className={cn("flex w-full flex-col overflow-hidden bg-background font-sans text-foreground", className)}
      shouldFilter
      {...props}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder={placeholder}
        onClose={onClose}
        closeLabel={closeLabel}
      />
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-base ease-standard motion-reduce:transition-none",
          showList ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div ref={listWrapperRef} className="overflow-hidden">
          <CommandList className="max-h-(--command-list-max-height) overflow-y-auto px-3 pb-3">
            {!hasQuery && suggestions}
            {children}
            {hasQuery && <CommandEmpty>{emptyLabel ?? labels.noResults}</CommandEmpty>}
          </CommandList>
        </div>
      </div>
    </CommandPrimitive>
  )
}

type CommandDialogProps = React.ComponentProps<typeof Dialog> & {
  /** Título (só leitor de tela); padrão vem de useLabels().search. */
  title?: string
  /** Descrição (só leitor de tela); padrão vem de useLabels().searchDescription. */
  description?: string
  className?: string
  showCloseButton?: boolean
  placeholder?: string
  onClose?: () => void
}

/** Paleta dentro do diálogo do sistema. Ponto de entrada principal. */
function CommandDialog({
  title,
  description,
  children,
  className,
  showCloseButton = false,
  placeholder,
  onClose,
  ...props
}: CommandDialogProps) {
  const labels = useLabels()
  return (
    <Dialog {...props}>
      <DialogContent className={cn("gap-0 overflow-hidden p-0", className)} showCloseButton={showCloseButton}>
        <DialogHeader className="sr-only">
          <DialogTitle>{title ?? labels.search}</DialogTitle>
          <DialogDescription>{description ?? labels.searchDescription}</DialogDescription>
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
  placeholder,
  onClose,
  closeLabel,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  onClose?: () => void
  closeLabel?: string
}) {
  const labels = useLabels()
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 p-3">
      <div className="flex h-(--command-input-height) min-w-0 flex-1 items-center gap-2 rounded-control border border-border bg-background px-3">
        <MagnifyingGlassIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        <CommandPrimitive.Input
          data-slot="command-input"
          placeholder={placeholder ?? labels.search}
          // 16px mínimo: abaixo disso o iOS dá zoom ao focar o campo.
          className={cn(
            "focus-ring h-full w-full bg-transparent font-sans text-(length:--command-input-font-size) text-foreground placeholder:text-muted-foreground",
            "disabled:cursor-not-allowed",
            className
          )}
          {...props}
        />
      </div>
      {onClose && (
        <button type="button" onClick={onClose} className={OVERLAY_CLOSE}>
          <XIcon aria-hidden="true" className="size-5" />
          <span className="sr-only">{closeLabel ?? labels.closeSearch}</span>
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

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center font-sans text-ui text-muted-foreground", className)}
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 pt-2 text-foreground",
        "[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-sans [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-(--menu-label-tracking) [&_[cmdk-group-heading]]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

// O separador do cmdk fixa role="separator", que não pode ser filho de
// listbox (só option e group). Este é só visual (role="none") e, como o do
// cmdk, some durante a busca, a menos que `alwaysRender`.
function CommandSeparator({
  className,
  alwaysRender = false,
  ...props
}: React.ComponentProps<"div"> & { alwaysRender?: boolean }) {
  const searching = useCommandState((state) => state.search.length > 0)
  if (searching && !alwaysRender) return null
  return (
    <div
      role="none"
      data-slot="command-separator"
      cmdk-separator=""
      className={cn("-mx-1 my-2 h-px bg-border-subtle", className)}
      {...props}
    />
  )
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex min-h-11 cursor-default select-none items-center gap-2 rounded-pill border border-transparent px-4 text-ui",
        "data-[selected=true]:bg-surface-hover",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:border-dashed data-[disabled=true]:border-muted-foreground data-[disabled=true]:text-muted-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='text-'])]:text-muted-foreground",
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
      className={cn("ml-auto hidden font-sans text-caption tracking-widest text-muted-foreground sm:inline", className)}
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
export type { CommandDialogProps, CommandProps }
