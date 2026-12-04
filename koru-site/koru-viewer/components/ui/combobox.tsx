"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { Command as CommandPrimitive } from "cmdk"
import { CaretDownIcon, CheckIcon, XIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

/*
 * Campo com busca e lista (autocompletar). Estrutura do legacy
 * (base/combobox.tsx): Combobox, Value, Trigger, Clear, Input, Content, List,
 * Item, Group, Label, Collection, Empty, Separator, Chips, Chip, ChipsInput,
 * useComboboxAnchor. O legacy usa @base-ui/react (não instalado); aqui a
 * base é cmdk (filtro, setas, Enter) + Popover do Radix (painel, posição,
 * Esc, clique fora). Diferenças de API: valores são strings; o rótulo do
 * valor vem de `itemToString` (padrão: o próprio valor); `multiple` usa
 * string[]. O foco fica no campo o tempo todo (o painel não rouba foco) e
 * o painel só tem o filtro da digitação depois de a pessoa digitar.
 * Visual do Korú: campo em pílula com fio de tinta (h-12), painel papel com
 * fio e sombra de sheet, movimento por data-koru-menu, item destacado em
 * mist-50 e item marcado em mist-200 + shadow-marcado (como o segmentado),
 * chips em pílula areia. Sem anel de foco (contorno da base, A11Y-03).
 * Desabilitado: borda tracejada, sem opacidade (IDV-03).
 */

interface ComboboxContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  multiple: boolean
  values: string[]
  toggle: (value: string) => void
  clear: () => void
  query: string
  setQuery: (query: string) => void
  tocou: boolean
  setTocou: (tocou: boolean) => void
  itemToString: (value: string) => string
  disabled: boolean
}

const ComboboxContext = React.createContext<ComboboxContextValue | null>(null)

function useCombobox() {
  const ctx = React.useContext(ComboboxContext)
  if (!ctx) throw new Error("Os componentes Combobox* precisam estar dentro de <Combobox>.")
  return ctx
}

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
}

type ComboboxProps = {
  /** Lista aberta (controlado). */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Texto do rótulo de um valor (padrão: o próprio valor). */
  itemToString?: (value: string) => string
  disabled?: boolean
  children?: React.ReactNode
} & (
  | {
      multiple?: false
      value?: string | null
      defaultValue?: string | null
      onValueChange?: (value: string | null) => void
    }
  | {
      multiple: true
      value?: string[]
      defaultValue?: string[]
      onValueChange?: (value: string[]) => void
    }
)

function Combobox(props: ComboboxProps) {
  const { itemToString = (v: string) => v, disabled = false, children } = props
  const multiple = props.multiple === true

  const [abertoInterno, setAbertoInterno] = React.useState(props.defaultOpen ?? false)
  const open = props.open ?? abertoInterno

  const [valorInterno, setValorInterno] = React.useState<string[]>(() => {
    const inicial = props.defaultValue
    return Array.isArray(inicial) ? inicial : inicial ? [inicial] : []
  })
  const valorControlado = props.value
  const values = valorControlado !== undefined
    ? Array.isArray(valorControlado) ? valorControlado : valorControlado ? [valorControlado] : []
    : valorInterno

  const [query, setQuery] = React.useState("")
  const [tocou, setTocou] = React.useState(false)

  const setOpen = React.useCallback(
    (proximo: boolean) => {
      if (disabled && proximo) return
      setAbertoInterno(proximo)
      props.onOpenChange?.(proximo)
      if (!proximo) setTocou(false)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled, props.onOpenChange]
  )

  const emitir = (proximo: string[]) => {
    setValorInterno(proximo)
    if (props.multiple === true) props.onValueChange?.(proximo)
    else (props.onValueChange as ((v: string | null) => void) | undefined)?.(proximo[0] ?? null)
  }

  const toggle = (valor: string) => {
    if (multiple) {
      emitir(values.includes(valor) ? values.filter((v) => v !== valor) : [...values, valor])
      setQuery("")
      setTocou(false)
    } else {
      emitir([valor])
      setOpen(false)
    }
  }

  // Seleção única: o campo mostra o rótulo do valor escolhido.
  const rotuloUnico = !multiple && values[0] ? itemToString(values[0]) : ""
  React.useEffect(() => {
    if (!multiple && !tocou) setQuery(rotuloUnico)
  }, [multiple, tocou, rotuloUnico])

  const ctx: ComboboxContextValue = {
    open,
    setOpen,
    multiple,
    values,
    toggle,
    clear: () => {
      emitir([])
      setQuery("")
      setTocou(false)
    },
    query,
    setQuery,
    tocou,
    setTocou,
    itemToString,
    disabled,
  }

  return (
    <ComboboxContext.Provider value={ctx}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <CommandPrimitive
          data-slot="combobox"
          className="contents"
          loop
          shouldFilter
          // Sem digitação, mostra a lista inteira (o campo mostra o valor escolhido).
          filter={(valor, busca, palavras) => {
            if (!tocou || !busca) return 1
            const alvo = normalizar(`${valor} ${(palavras ?? []).join(" ")}`)
            return alvo.includes(normalizar(busca)) ? 1 : 0
          }}
        >
          {children}
        </CommandPrimitive>
      </PopoverPrimitive.Root>
    </ComboboxContext.Provider>
  )
}

/** Mostra o valor escolhido como texto (ou o que vier em children). */
function ComboboxValue({ className, children, ...props }: React.ComponentProps<"span">) {
  const { values, itemToString } = useCombobox()
  return (
    <span data-slot="combobox-value" className={className} {...props}>
      {children ?? values.map(itemToString).join(", ")}
    </span>
  )
}

function ComboboxTrigger({ className, children, ...props }: React.ComponentProps<"button">) {
  const { open, setOpen, disabled } = useCombobox()
  return (
    <button
      type="button"
      data-slot="combobox-trigger"
      aria-label="Abrir opções"
      aria-expanded={open}
      tabIndex={-1}
      disabled={disabled}
      // O foco fica no campo: o clique não o tira de lá.
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => setOpen(!open)}
      className={cn(
        "press inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full p-0 text-ink-muted hover:bg-mist-50 disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      {children}
      <CaretDownIcon
        data-slot="combobox-trigger-icon"
        aria-hidden="true"
        weight="bold"
        className={cn("pointer-events-none size-5 transition-transform duration-fast ease-out motion-reduce:transition-none", open && "rotate-180")}
      />
    </button>
  )
}

function ComboboxClear({ className, ...props }: React.ComponentProps<"button">) {
  const { clear, disabled } = useCombobox()
  return (
    <button
      type="button"
      data-slot="combobox-clear"
      aria-label="Limpar seleção"
      tabIndex={-1}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={clear}
      className={cn(
        "press inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-mist-50 hover:text-ink disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      <XIcon aria-hidden="true" weight="bold" className="pointer-events-none size-5" />
    </button>
  )
}

function useCampo(onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>) {
  const { open, setOpen, setQuery, setTocou, query } = useCombobox()
  return {
    value: query,
    "aria-expanded": open,
    onValueChange: (texto: string) => {
      setQuery(texto)
      setTocou(true)
      if (!open) setOpen(true)
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented) return
      if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault()
        setOpen(true)
      } else if (open && e.key === "Escape") {
        e.preventDefault()
        setOpen(false)
      }
    },
  }
}

function ComboboxInput({
  className,
  children,
  showTrigger = true,
  showClear = false,
  onKeyDown,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  const { disabled, values } = useCombobox()
  const campo = useCampo(onKeyDown)
  const { onValueChange, ...resto } = campo

  return (
    <PopoverPrimitive.Anchor asChild>
      <div
        data-slot="combobox-input-group"
        data-disabled={disabled || undefined}
        className={cn(
          "group/combobox-input flex h-12 w-full items-center rounded-full border border-ink bg-paper pl-4 pr-1",
          "transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
          "has-[input[aria-invalid=true]]:border-destaque has-[input[aria-invalid=true]]:shadow-erro",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-ink has-[input:focus-visible]:outline-offset-2",
          "data-[disabled]:border-dashed data-[disabled]:bg-mist-100",
          className
        )}
      >
        <CommandPrimitive.Input
          data-slot="combobox-input"
          disabled={disabled}
          className="h-full min-w-0 flex-1 bg-transparent font-sans text-ui text-ink focus-visible:outline-none placeholder:text-ink-muted disabled:cursor-not-allowed"
          onValueChange={onValueChange}
          {...resto}
          {...props}
        />
        {showClear && values.length > 0 && <ComboboxClear />}
        {showTrigger && <ComboboxTrigger />}
        {children}
      </div>
    </PopoverPrimitive.Anchor>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="combobox-content"
        data-koru-menu=""
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        // O foco fica no campo; clique no próprio campo não fecha o painel.
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          const alvo = e.target as HTMLElement | null
          if (alvo?.closest("[data-slot=combobox-input-group], [data-slot=combobox-chips]")) e.preventDefault()
        }}
        className={cn(
          "relative z-50 max-h-96 w-(--radix-popover-trigger-width) min-w-(--radix-popover-trigger-width) max-w-(--radix-popover-content-available-width) overflow-clip rounded-md border border-ink bg-paper p-1.5 text-ink shadow-sheet",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="combobox-list"
      className={cn("max-h-60 scroll-py-1 overflow-y-auto overflow-x-hidden", className)}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  value,
  onSelect,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.Item>, "value"> & {
  /** Valor da opção (string). */
  value: string
}) {
  const { values, toggle, itemToString } = useCombobox()
  const marcado = values.includes(value)
  return (
    <CommandPrimitive.Item
      data-slot="combobox-item"
      data-checked={marcado || undefined}
      value={value}
      keywords={[itemToString(value)]}
      onSelect={(v) => {
        onSelect?.(v)
        toggle(value)
      }}
      className={cn(
        "relative flex min-h-11 w-full cursor-pointer select-none items-center gap-2 rounded-full py-2 pl-4 pr-10 font-sans text-ui text-ink",
        "transition-[background-color,box-shadow] duration-fast ease-suave",
        "data-[selected=true]:bg-mist-50 data-[checked]:bg-mist-200 data-[checked]:shadow-marcado",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:cursor-not-allowed data-[disabled=true]:border data-[disabled=true]:border-dashed data-[disabled=true]:border-ink",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    >
      {children ?? itemToString(value)}
      {marcado && (
        <span data-slot="combobox-item-indicator" className="pointer-events-none absolute right-4 flex size-5 items-center justify-center">
          <CheckIcon aria-hidden="true" weight="bold" className="size-5" />
        </span>
      )}
    </CommandPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return <CommandPrimitive.Group data-slot="combobox-group" className={cn(className)} {...props} />
}

function ComboboxLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="combobox-label"
      role="presentation"
      className={cn("px-3 py-1.5 font-sans text-caption font-medium uppercase tracking-wide text-ink-muted", className)}
      {...props}
    />
  )
}

/** Passagem direta: o cmdk já só monta o que a lista mostra. */
function ComboboxCollection({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function ComboboxEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="combobox-empty"
      className={cn("flex w-full justify-center px-3 py-3 text-center font-sans text-ui text-ink-muted", className)}
      {...props}
    />
  )
}

function ComboboxSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-mist-200", className)}
      {...props}
    />
  )
}

/** Contêiner dos chips (seleção múltipla); é também a âncora do painel. */
function ComboboxChips({ className, ...props }: React.ComponentProps<"div">) {
  const { disabled } = useCombobox()
  return (
    <PopoverPrimitive.Anchor asChild>
      <div
        data-slot="combobox-chips"
        data-disabled={disabled || undefined}
        className={cn(
          "flex min-h-12 w-full flex-wrap items-center gap-1.5 rounded-md border border-ink bg-paper px-3 py-1.5 font-sans text-ui",
          "transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
          "has-[input[aria-invalid=true]]:border-destaque has-[input[aria-invalid=true]]:shadow-erro",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-ink has-[input:focus-visible]:outline-offset-2",
          "data-[disabled]:border-dashed data-[disabled]:bg-mist-100",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Anchor>
  )
}

function ComboboxChip({
  className,
  children,
  value,
  showRemove = true,
  ...props
}: React.ComponentProps<"span"> & {
  /** Valor que o chip representa; o botão de remover o tira da seleção. */
  value: string
  showRemove?: boolean
}) {
  const { toggle, disabled, itemToString } = useCombobox()
  return (
    <span
      data-slot="combobox-chip"
      className={cn(
        "centro-otico inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-ink bg-mist-100 pl-3 pr-1 font-sans text-caption font-medium text-ink",
        className
      )}
      {...props}
    >
      {children ?? itemToString(value)}
      {showRemove && (
        <button
          type="button"
          data-slot="combobox-chip-remove"
          aria-label={`Remover ${itemToString(value)}`}
          disabled={disabled}
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => toggle(value)}
          className="relative inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-fast ease-suave hover:bg-mist-200 disabled:cursor-not-allowed before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']"
        >
          <XIcon aria-hidden="true" weight="bold" className="pointer-events-none size-3.5" />
        </button>
      )}
    </span>
  )
}

function ComboboxChipsInput({
  className,
  onKeyDown,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange" | "type">) {
  const { disabled } = useCombobox()
  const { onValueChange, ...resto } = useCampo(onKeyDown)
  return (
    <CommandPrimitive.Input
      data-slot="combobox-chip-input"
      disabled={disabled}
      className={cn("min-h-8 min-w-16 flex-1 bg-transparent text-ink focus-visible:outline-none placeholder:text-ink-muted", className)}
      onValueChange={onValueChange}
      {...resto}
      {...props}
    />
  )
}

/** Ref para ancorar o painel em outro elemento (mantida pela compatibilidade com o legacy). */
function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
