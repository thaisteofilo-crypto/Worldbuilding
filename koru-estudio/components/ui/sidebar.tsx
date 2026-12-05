"use client"

import * as React from "react"
import { CaretDownIcon, ListIcon, MagnifyingGlassIcon, SidebarSimpleIcon } from "@phosphor-icons/react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { useIsMobile } from "@/hooks/use-is-mobile"
import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { CommandDialog } from "@/components/ui/command"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

/*
 * Barra lateral. SidebarProvider (estado aberto/recolhido, cookie,
 * localStorage opcional, atalho Ctrl/Cmd+B); Sidebar com variantes
 * sidebar/inset (floating é alias de sidebar) e collapsible offcanvas/icon/none, gaveta no
 * celular; Trigger, Rail, Search, Inset, Header, Footer, Separator, Content,
 * Group (+Label, Action, Content), Menu (+Item, Button, Action, Badge,
 * Skeleton), MenuSub (+Item, Button) e MenuCollapsible.
 * - painel sem fios: flutua com recuo da tela (--sidebar-offset), cantos
 *   generosos e sombra suave; seções separadas por espaço, não por linha;
 * - itens com cantos concêntricos (raio do painel − recuo interno): repouso
 *   muted, hover surface-hover, ativo marcado por fundo + peso 500;
 * - nenhum item abaixo de 44px;
 *   desabilitado com fio tracejado, sem opacidade;
 * - ícones herdam a cor do texto;
 * - movimento: largura e posição em duration-base com ease-emphasized; tudo
 *   desligado sob movimento reduzido;
 * - celular: gaveta (Drawer) e gatilho em círculo de 44px; a busca usa a
 *   paleta de comandos (CommandDialog);
 * - o Rail (faixa de arrasto) só aparece com mouse (pointer: fine); o
 *   controle de toque é o SidebarTrigger de 44px.
 * Medidas em tokens/components/navigation-layout.css (--sidebar-*).
 */

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

/** Estado e controles da barra lateral; só dentro de SidebarProvider. */
function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar deve ser usado dentro de um SidebarProvider.")
  }
  return context
}

/**
 * Fecha a navegação do celular só depois de uma seleção não cancelada, na
 * mesma aba (clique com Ctrl/Cmd/Shift, botão do meio, download, alvo
 * externo ou item desabilitado não fecham).
 */
function useSidebarSelection(
  closeOnSelect: boolean,
  onClick?: React.MouseEventHandler<HTMLButtonElement>
): React.MouseEventHandler<HTMLButtonElement> {
  const sidebar = React.useContext(SidebarContext)

  return (event) => {
    onClick?.(event)
    if (
      !closeOnSelect ||
      !sidebar?.isMobile ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.currentTarget.getAttribute("aria-disabled") === "true"
    )
      return

    const link = event.currentTarget.closest("a")
    if (link && (link.hasAttribute("download") || (link.target && link.target !== "_self"))) return

    sidebar.setOpenMobile(false)
  }
}

/** Botão redondo só de ícone, discreto (ações de grupo e de item). */
const SUBTLE_ICON_BUTTON =
  "focus-ring press inline-flex size-11 shrink-0 items-center justify-center rounded-pill text-muted-foreground hover:bg-surface hover:text-foreground [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0"

/** Provedor: estado aberto/recolhido, persistência e atalho de teclado. */
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  storageKey,
  collapseBelow = 1180,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Chave do localStorage; com ela o estado aberto/recolhido sobrevive entre sessões. */
  storageKey?: string
  /** Largura de janela (px) abaixo da qual a barra recolhe sozinha no desktop. */
  collapseBelow?: number
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  // Estado interno; openProp e setOpenProp permitem controle de fora.
  const [_open, _setOpen] = React.useState(() => {
    if (storageKey) {
      try {
        const stored = localStorage.getItem(storageKey)
        if (stored !== null) {
          return stored === "true"
        }
      } catch {
        // localStorage indisponível (servidor, janela privada)
      }
    }
    return defaultOpen
  })
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`

      if (storageKey) {
        try {
          localStorage.setItem(storageKey, String(openState))
        } catch {
          // localStorage indisponível
        }
      }
    },
    [setOpenProp, open, storageKey]
  )

  // Recolhe sozinha quando a janela cruza o ponto de corte.
  const setOpenRef = React.useRef(setOpen)
  const isMobileRef = React.useRef(isMobile)
  React.useEffect(() => {
    setOpenRef.current = setOpen
  }, [setOpen])
  React.useEffect(() => {
    isMobileRef.current = isMobile
  }, [isMobile])

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${collapseBelow - 1}px)`)
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches && !isMobileRef.current) {
        setOpenRef.current(false)
      }
    }
    if (mql.matches && !isMobileRef.current) {
      setOpenRef.current(false)
    }
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [collapseBelow])

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  // Atalho Ctrl/Cmd + B.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  // data-state="expanded" | "collapsed" facilita o estilo por classe.
  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({ state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <div
          data-slot="sidebar-wrapper"
          style={style}
          className={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-surface", className)}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

/** Painel lateral recolhível, com gaveta no celular. Só à esquerda. */
function Sidebar({
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  mobileHeader,
  openLabel,
  title,
  description,
  ...props
}: React.ComponentProps<"div"> & {
  /** `sidebar` já flutua (recuo, cantos e sombra); `floating` é alias mantido por compatibilidade. */
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
  /** Conteúdo no topo da gaveta do celular (contadores, resumo). */
  mobileHeader?: React.ReactNode
  /** Nome acessível do gatilho do celular (padrão: labels.openMenu). */
  openLabel?: string
  /** Título da gaveta, só para leitor de tela (padrão: labels.menu). */
  title?: string
  /** Descrição da gaveta, só para leitor de tela (padrão: labels.mainNavigation). */
  description?: string
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()
  const labels = useLabels()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        data-variant={variant}
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col overflow-hidden rounded-(--sidebar-radius) bg-(--sidebar-bg) text-foreground",
          variant !== "inset" && "shadow-(--sidebar-shadow)",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    // Na gaveta entra só o SidebarContent (sem cabeçalho nem rodapé).
    // Fragments são abertos para achar o SidebarContent dentro deles.
    const flatten = (nodes: React.ReactNode): React.ReactNode[] =>
      React.Children.toArray(nodes).flatMap((child) =>
        React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment
          ? flatten(child.props.children)
          : [child]
      )
    const contentOnly = flatten(children).filter((child) => {
      return React.isValidElement(child) && child.type === SidebarContent
    })

    return (
      <>
        <button
          type="button"
          data-sidebar="mobile-trigger"
          data-slot="sidebar-mobile-trigger"
          className={cn(
            SUBTLE_ICON_BUTTON,
            "fixed top-(--sidebar-trigger-top) left-(--sidebar-trigger-left) z-overlay md:hidden"
          )}
          onClick={() => setOpenMobile(true)}
        >
          <ListIcon aria-hidden="true" />
          <span className="sr-only">{openLabel ?? labels.openMenu}</span>
        </button>
        <Drawer open={openMobile} onOpenChange={setOpenMobile} direction="bottom">
          <DrawerContent
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            className="max-h-(--sidebar-drawer-max-height) p-0 text-foreground [&_[data-sidebar=search]]:hidden"
          >
            <DrawerHeader className="sr-only">
              <DrawerTitle>{title ?? labels.menu}</DrawerTitle>
              <DrawerDescription>{description ?? labels.mainNavigation}</DrawerDescription>
            </DrawerHeader>
            <div className="flex h-full w-full flex-col overflow-y-auto px-1 pb-6 pt-2">
              {mobileHeader && (
                <div
                  data-slot="sidebar-mobile-header"
                  className="flex items-center justify-center gap-2 px-2 pb-4"
                >
                  {mobileHeader}
                </div>
              )}
              {contentOnly}
            </div>
          </DrawerContent>
        </Drawer>
      </>
    )
  }

  return (
    <div
      className="group peer hidden text-foreground md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side="left"
      data-slot="sidebar"
    >
      {/* Reserva o espaço da barra no desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-[calc(var(--sidebar-width)+var(--sidebar-offset))] bg-transparent transition-[width] duration-base ease-emphasized motion-reduce:transition-none",
          "group-data-[collapsible=offcanvas]:group-data-[state=collapsed]:w-(--sidebar-gap-collapsed) group-data-[collapsible=offcanvas]:group-data-[state=expanded]:w-0",
          "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+var(--sidebar-padding)*2+var(--sidebar-offset))]",
          "group-data-[variant=inset]:w-(--sidebar-width) group-data-[variant=inset]:group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+var(--sidebar-padding)*2)]"
        )}
      >
        {/* Gatilho fixo quando a barra está recolhida no modo offcanvas */}
        {collapsible === "offcanvas" && (
          <SidebarTrigger
            data-slot="sidebar-offcanvas-trigger"
            className={cn(
              "fixed top-(--sidebar-trigger-top) left-(--sidebar-trigger-left) z-overlay",
              state === "collapsed" ? "visible" : "invisible"
            )}
          />
        )}
      </div>
      <div
        data-slot="sidebar-container"
        className={cn(
          // Flutua com recuo da tela; no inset encosta e quem flutua é a área principal.
          "fixed inset-y-(--sidebar-offset) left-(--sidebar-offset) z-overlay hidden w-(--sidebar-width) transition-[left,right,width] duration-base ease-emphasized motion-reduce:transition-none md:flex",
          "group-data-[variant=inset]:inset-y-0 group-data-[variant=inset]:left-0",
          "group-data-[collapsible=offcanvas]:left-[calc((var(--sidebar-width)+var(--sidebar-offset)*2)*-1)]",
          "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+var(--sidebar-padding)*2)]",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className={cn(
            // Sem fios: o painel se separa da página por fundo, sombra e recuo.
            "flex h-full w-full flex-col overflow-hidden rounded-(--sidebar-radius) bg-(--sidebar-bg) shadow-(--sidebar-shadow)",
            "group-data-[variant=inset]:rounded-none group-data-[variant=inset]:shadow-none"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

/** Botão em círculo que abre e fecha a barra. */
function SidebarTrigger({
  className,
  onClick,
  label,
  ...props
}: React.ComponentProps<"button"> & {
  /** Nome acessível (padrão: labels.toggleSidebar). */
  label?: string
}) {
  const { toggleSidebar } = useSidebar()
  const labels = useLabels()

  return (
    <button
      type="button"
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      className={cn(SUBTLE_ICON_BUTTON, className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <SidebarSimpleIcon aria-hidden="true" />
      <span className="sr-only">{label ?? labels.toggleSidebar}</span>
    </button>
  )
}

const subscribeNever = () => () => {}
const platformModifier = () => (/mac|iphone|ipad/i.test(navigator.platform) ? "⌘" : "Ctrl")

/** Busca da barra: abre a paleta de comandos (atalho Ctrl/Cmd + tecla). */
function SidebarSearch({
  className,
  shortcut = "K",
  label,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  shortcut?: string
  /** Texto do botão e nome acessível (padrão: labels.search). */
  label?: string
}) {
  const [open, setOpen] = React.useState(false)
  // "Ctrl" fora do macOS; no servidor e na hidratação vale "Ctrl", no cliente lê a plataforma.
  const modifier = React.useSyncExternalStore(subscribeNever, platformModifier, () => "Ctrl")
  const { state } = useSidebar()
  const labels = useLabels()
  const text = label ?? labels.search

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toUpperCase() === shortcut.toUpperCase() && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [shortcut])

  const searchButton = (
    <button
      type="button"
      data-slot="sidebar-search"
      data-sidebar="search"
      className={cn(
        "focus-ring press flex h-(--sidebar-search-height) w-full items-center gap-2 rounded-(--sidebar-item-radius) bg-(--sidebar-field-bg) px-3 font-sans text-ui text-muted-foreground hover:bg-surface-active hover:text-foreground [&>svg]:size-5 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-(--sidebar-search-height) group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0",
        className
      )}
      aria-label={text}
      onClick={() => setOpen(true)}
      {...props}
    >
      <MagnifyingGlassIcon aria-hidden="true" />

      <span className="flex-1 text-left group-data-[collapsible=icon]:hidden" aria-hidden="true">
        {text}
      </span>

      <span className="flex items-center gap-1 text-caption group-data-[collapsible=icon]:hidden" aria-hidden="true">
        <kbd className="rounded-pill bg-(--sidebar-bg) px-2 py-0.5 font-sans">{modifier}</kbd>
        <span>+</span>
        <kbd className="rounded-pill bg-(--sidebar-bg) px-2 py-0.5 font-sans">{shortcut}</kbd>
      </span>
    </button>
  )

  return (
    <>
      {state === "collapsed" ? (
        <Tooltip>
          <TooltipTrigger asChild>{searchButton}</TooltipTrigger>
          <TooltipContent side="right" align="center">
            {text} ({modifier} + {shortcut})
          </TooltipContent>
        </Tooltip>
      ) : (
        searchButton
      )}
      <CommandDialog open={open} onOpenChange={setOpen}>
        {children}
      </CommandDialog>
    </>
  )
}

/** Faixa fina na borda da barra para alternar com o mouse. */
function SidebarRail({ className, label, ...props }: React.ComponentProps<"button"> & { label?: string }) {
  const { toggleSidebar } = useSidebar()
  const labels = useLabels()
  const text = label ?? labels.toggleSidebar

  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label={text}
      tabIndex={-1}
      onClick={toggleSidebar}
      title={text}
      className={cn(
        "absolute inset-y-0 -right-4 z-sticky hidden w-4 -translate-x-1/2 pointer-fine:sm:flex",
        "cursor-w-resize [[data-state=collapsed]_&]:cursor-e-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0",
        "[[data-collapsible=offcanvas]_&]:-right-2",
        className
      )}
      {...props}
    />
  )
}

/** Área principal; se ajusta quando há barra ao lado. */
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col bg-background",
        "md:peer-data-[variant=inset]:m-(--sidebar-offset) md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-(--sidebar-radius) md:peer-data-[variant=inset]:shadow-(--sidebar-shadow) md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-(--sidebar-offset)",
        className
      )}
      {...props}
    />
  )
}

/** Campo de texto na barra. */
function SidebarInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return <Input data-slot="sidebar-input" data-sidebar="input" className={cn("w-full", className)} {...props} />
}

/** Cabeçalho no topo da barra. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn(
        "flex items-center justify-between gap-2 py-2 pl-4 pr-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0",
        className
      )}
      {...props}
    />
  )
}

/** Rodapé da barra. */
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" data-sidebar="footer" className={cn("flex flex-col gap-2 p-(--sidebar-padding)", className)} {...props} />
}

/** Pausa entre seções da barra: só espaço, sem fio (a separação é pelo vazio). */
function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="none"
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("h-(--sidebar-group-gap) shrink-0", className)}
      {...props}
    />
  )
}

/** Miolo rolável da barra. */
function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-(--sidebar-padding) group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

/** Seção da barra. */
function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col py-2", className)}
      {...props}
    />
  )
}

/** Rótulo da seção: caixa alta, peso 700 e entreletra aberta. */
function SidebarGroupLabel({ className, asChild = false, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "flex h-8 shrink-0 items-center rounded-control px-3 font-sans text-caption font-bold uppercase tracking-(--sidebar-label-tracking) text-muted-foreground transition-[margin] duration-base ease-standard motion-reduce:transition-none [&>svg]:size-5 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:invisible group-data-[collapsible=icon]:-mt-8",
        className
      )}
      {...props}
    />
  )
}

/** Ação no canto da seção (botão em círculo de 44px). */
function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      {...(asChild ? {} : { type: "button" as const })}
      className={cn(SUBTLE_ICON_BUTTON, "absolute right-0 top-0 group-data-[collapsible=icon]:hidden", className)}
      {...props}
    />
  )
}

/** Conteúdo da seção. */
function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group-content" data-sidebar="group-content" className={cn("w-full text-ui", className)} {...props} />
}

/** Lista de navegação. */
function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      {...props}
    />
  )
}

/** Item da lista de navegação. */
function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" className={cn("group/menu-item relative", className)} {...props} />
}

const sidebarMenuButtonVariants = cva(
  [
    "focus-ring press peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-(--sidebar-item-radius) border border-transparent px-3 text-left font-sans text-ui font-normal text-muted-foreground",
    "hover:bg-surface-hover hover:text-foreground active:bg-surface-hover active:text-foreground",
    "data-[active=true]:bg-(--sidebar-item-active-bg) data-[active=true]:font-medium data-[active=true]:text-foreground",
    "data-[state=open]:hover:bg-surface-hover data-[state=open]:hover:text-foreground",
    // desabilitado: fio tracejado, sem opacidade
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-dashed disabled:border-border disabled:hover:bg-transparent",
    "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:border-dashed aria-disabled:border-border",
    "group-has-data-[sidebar=menu-action]/menu-item:pr-12",
    "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden",
    "[&>span:last-child]:truncate [&>svg]:size-5 [&>svg]:shrink-0 cursor-pointer",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-(--sidebar-item-height-sm) group-data-[collapsible=icon]:size-(--sidebar-item-height-sm)!",
        md: "h-(--sidebar-item-height-md) group-data-[collapsible=icon]:size-(--sidebar-item-height-md)!",
        lg: "h-(--sidebar-item-height-lg) group-data-[collapsible=icon]:size-(--sidebar-item-height-lg)!",
      },
    },
    defaultVariants: { size: "md" },
  }
)

/** Botão de navegação; com `tooltip`, mostra a dica quando a barra está recolhida. */
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  outlined = false,
  size = "md",
  tooltip,
  closeOnSelect = false,
  onClick,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  outlined?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
  /** Fecha a gaveta do celular depois de uma navegação não cancelada. */
  closeOnSelect?: boolean
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot.Root : "button"
  const { isMobile, state } = useSidebar()
  const handleClick = useSidebarSelection(closeOnSelect, onClick)

  const tooltipLabel = typeof tooltip === "string" ? tooltip : undefined

  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      aria-label={tooltipLabel}
      className={cn(sidebarMenuButtonVariants({ size }), outlined && "border-border-subtle hover:border-border", className)}
      {...props}
      onClick={handleClick}
    />
  )

  if (!tooltip) {
    return button
  }

  if (typeof tooltip === "string") {
    tooltip = { children: tooltip }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile} {...tooltip} />
    </Tooltip>
  )
}

/** Ação secundária sobre o item (botão em círculo de 44px). */
function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  showOnHover?: boolean
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      {...(asChild ? {} : { type: "button" as const })}
      className={cn(
        SUBTLE_ICON_BUTTON,
        "absolute right-0 peer-hover/menu-button:text-foreground",
        "peer-data-[size=sm]/menu-button:top-0 peer-data-[size=md]/menu-button:top-0.5 peer-data-[size=lg]/menu-button:top-1.5",
        "group-data-[collapsible=icon]:hidden",
        // Só some com mouse; no toque a ação fica sempre à mostra.
        showOnHover &&
          "peer-data-[active=true]/menu-button:text-foreground group-focus-within/menu-item:visible group-hover/menu-item:visible data-[state=open]:visible pointer-fine:md:invisible",
        className
      )}
      {...props}
    />
  )
}

/** Selo de contagem sobre o item. */
function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute right-2 top-1/2 flex h-6 min-w-6 -translate-y-1/2 select-none items-center justify-center rounded-pill bg-(--sidebar-item-active-bg) px-1.5 font-sans text-caption font-medium tabular-nums text-foreground",
        "peer-data-[active=true]/menu-button:bg-(--sidebar-bg)",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

/** Esqueleto de item enquanto a lista carrega. */
function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // Largura determinística por instância.
  const id = React.useId()
  const width = React.useMemo(() => {
    const widths = ["70%", "55%", "85%", "60%", "75%", "50%", "90%", "65%"]
    return widths[Math.abs(id.charCodeAt(0)) % widths.length]
  }, [id])

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-11 items-center gap-2 rounded-(--sidebar-item-radius) px-3", className)}
      {...props}
    >
      {showIcon && <Skeleton className="size-5 rounded-pill bg-(--sidebar-item-active-bg)" data-sidebar="menu-skeleton-icon" />}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1 bg-(--sidebar-item-active-bg)"
        data-sidebar="menu-skeleton-text"
        style={{ "--skeleton-width": width } as React.CSSProperties}
      />
    </div>
  )
}

/** Sublista dentro de um item. */
function SidebarMenuSub({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"ul"> & {
  variant?: "default" | "inset"
}) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "flex min-w-0 flex-col gap-1 pt-1",
        "group-data-[collapsible=icon]:hidden",
        variant === "inset" && "ml-4 mr-0 py-1 pl-2",
        className
      )}
      {...props}
    />
  )
}

/** Item da sublista. */
function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

/** Botão ou link de um item da sublista. */
function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  children,
  closeOnSelect = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
  /** Fecha a gaveta do celular depois de uma navegação não cancelada. */
  closeOnSelect?: boolean
}) {
  const Comp = asChild ? Slot.Root : "button"
  const handleClick = useSidebarSelection(closeOnSelect, onClick)

  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        "focus-ring press flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-(--sidebar-item-radius) border border-transparent px-3 text-left font-sans text-muted-foreground",
        "hover:bg-surface-hover hover:text-foreground active:bg-surface-hover active:text-foreground",
        "data-[active=true]:bg-(--sidebar-item-active-bg) data-[active=true]:font-medium data-[active=true]:text-foreground",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-dashed disabled:border-border",
        "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:border-dashed aria-disabled:border-border",
        "[&>span:last-child]:truncate [&>svg]:size-5 [&>svg]:shrink-0",
        size === "sm" && "text-caption",
        size === "md" && "text-ui",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
      onClick={handleClick}
    >
      {children}
    </Comp>
  )
}

type SidebarMenuCollapsibleProps = Omit<React.ComponentProps<typeof Collapsible>, "asChild" | "children"> & {
  label: string
  icon?: React.ReactNode
  /** Estado vindo de fora; abre o grupo (não controlado) quando passa a ativo. */
  isActive?: boolean
  size?: React.ComponentProps<typeof SidebarMenuButton>["size"]
  children: React.ReactNode
}

/** Grupo expansível com suporte ao modo ícone e uma seta de disclosure. */
function SidebarMenuCollapsible({
  label,
  icon,
  isActive = false,
  size = "md",
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: SidebarMenuCollapsibleProps) {
  const { isMobile, state, setOpen } = useSidebar()
  const [expanded, setExpanded] = React.useState(defaultOpen ?? isActive)
  const wasActive = React.useRef(isActive)

  React.useEffect(() => {
    if (isActive && !wasActive.current && open === undefined) setExpanded(true)
    wasActive.current = isActive
  }, [isActive, open])

  return (
    <Collapsible
      {...props}
      asChild
      open={open ?? expanded}
      onOpenChange={(next) => {
        // Recolhida em ícones: abrir o grupo reabre a barra.
        if (state === "collapsed" && !isMobile) {
          setOpen(true)
          next = true
        }
        if (open === undefined) setExpanded(next)
        onOpenChange?.(next)
      }}
    >
      <SidebarMenuItem className={cn("group/sidebar-menu-collapsible", className)}>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton size={size} isActive={isActive} tooltip={label}>
            {icon}
            <span>{label}</span>
            <CaretDownIcon
              aria-hidden="true"
              className="ml-auto size-4! shrink-0 transition-transform duration-base ease-emphasized group-data-[collapsible=icon]:hidden group-data-[state=open]/sidebar-menu-collapsible:rotate-180 motion-reduce:transition-none"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub variant="inset">{children}</SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuCollapsible,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSearch,
  SidebarSeparator,
  SidebarTrigger,
  sidebarMenuButtonVariants,
  useSidebar,
}
export type { SidebarContextProps, SidebarMenuCollapsibleProps }
