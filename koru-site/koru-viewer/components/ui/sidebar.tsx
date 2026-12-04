"use client"

import * as React from "react"
import { CaretDownIcon, ListIcon, MagnifyingGlassIcon, SidebarSimpleIcon } from "@phosphor-icons/react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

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
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { SidebarContext, type SidebarContextProps, useIsMobile, useSidebar } from "@/lib/ui/sidebar-context"
import { useSidebarSelection } from "@/lib/ui/use-sidebar-selection"
import { cn } from "@/lib/utils"

/*
 * Barra lateral. Estrutura do @overlens/legacy-components/core/sidebar
 * (SidebarProvider com cookie, localStorage e atalho Ctrl/Cmd+B; Sidebar
 * com variantes sidebar/floating/inset e collapsible offcanvas/icon/none;
 * gaveta no celular; Trigger, Rail, Search, Inset, Header, Footer,
 * Separator, Content, Group(+Label/Action/Content), Menu(+Item, Button,
 * Action, Badge, Skeleton), MenuSub(+Item, Button) e
 * SidebarMenuCollapsible, que no legacy era um arquivo à parte). Trocas
 * para o Korú:
 * - superfície de papel com fio mist-200 (sem preto, sem dark); itens em
 *   pílula: repouso ink-muted, hover mist-50, ativo mist-100 + peso 500;
 * - nenhum item abaixo de 44px (xs e sm viram h-11); no modo ícone o item é
 *   um círculo (size-12); desabilitado com fio tracejado, sem opacity (IDV-03);
 * - ícones herdam a cor do texto (sem opacity para "apagar");
 * - rótulo de grupo no estilo de rótulo do site (caixa alta, 700, .14em);
 * - sem anel de foco do shadcn: o foco é o contorno da camada base (A11Y-03);
 * - movimento: largura e posição em 200ms ease-in-out (tela), setas em
 *   transform no mesmo ritmo; tudo desligado sob reduced-motion; nada de
 *   `linear`;
 * - celular: gaveta do Korú (Drawer) e gatilho em círculo de 44px; a busca
 *   usa a paleta de comandos do Korú (CommandDialog);
 * - o Rail (faixa de arrasto de 16px) só aparece com mouse (pointer: fine);
 *   o controle de toque é o SidebarTrigger de 44px.
 */

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_ICON = "3.5rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"
const SIDEBAR_COLLAPSE_BREAKPOINT = 1180

/** Botão redondo só de ícone, discreto (ações de grupo e de item). */
const ICONE_DISCRETO =
  "press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-mist-100 hover:text-ink [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0"

/** Provedor: estado aberto/recolhido, persistência e atalho de teclado. */
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  storageKey,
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
    const mql = window.matchMedia(`(max-width: ${SIDEBAR_COLLAPSE_BREAKPOINT - 1}px)`)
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
  }, [])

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
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-mist-100", className)}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

/**
 * Painel lateral recolhível, com gaveta no celular. Só à esquerda, por
 * decisão do legacy (não há variante à direita).
 */
function Sidebar({
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  mobileHeader,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
  /** Conteúdo no topo da gaveta do celular (contadores, resumo). */
  mobileHeader?: React.ReactNode
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn("flex h-full w-(--sidebar-width) flex-col border-r border-mist-200 bg-paper text-ink", className)}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    // Na gaveta entra só o SidebarContent (sem cabeçalho nem rodapé).
    const contentOnly = React.Children.toArray(children).filter((child) => {
      return React.isValidElement(child) && child.type === SidebarContent
    })

    return (
      <>
        <button
          type="button"
          data-sidebar="mobile-trigger"
          data-slot="sidebar-mobile-trigger"
          className={cn(ICONE_DISCRETO, "fixed left-3 top-1.5 z-50 md:hidden")}
          onClick={() => setOpenMobile(true)}
        >
          <ListIcon aria-hidden="true" />
          <span className="sr-only">Abrir menu</span>
        </button>
        <Drawer open={openMobile} onOpenChange={setOpenMobile} direction="bottom">
          <DrawerContent
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            className="max-h-[80dvh] p-0 text-ink [&_[data-sidebar=search]]:hidden"
          >
            <DrawerHeader className="sr-only">
              <DrawerTitle>Menu</DrawerTitle>
              <DrawerDescription>Navegação principal.</DrawerDescription>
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
      className="group peer hidden text-ink md:block"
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
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-base ease-in-out motion-reduce:transition-none",
          "group-data-[collapsible=offcanvas]:group-data-[state=collapsed]:w-14 group-data-[collapsible=offcanvas]:group-data-[state=expanded]:w-0",
          "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
        )}
      >
        {/* Gatilho fixo quando a barra está recolhida no modo offcanvas */}
        {collapsible === "offcanvas" && (
          <SidebarTrigger
            data-slot="sidebar-offcanvas-trigger"
            className={cn(
              "fixed left-3 top-1.5 z-40",
              state === "collapsed" ? "visible" : "invisible"
            )}
          />
        )}
      </div>
      <div
        data-slot="sidebar-container"
        className={cn(
          "fixed inset-y-0 z-40 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-base ease-in-out motion-reduce:transition-none md:flex",
          "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]",
          "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className={cn(
            "flex h-full w-full flex-col overflow-hidden border-r border-mist-200 bg-paper",
            "group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:shadow-float",
            "group-data-[variant=inset]:border-r-0 group-data-[variant=inset]:bg-mist-100"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

/** Botão em círculo que abre e fecha a barra. */
function SidebarTrigger({ className, onClick, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      type="button"
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      className={cn(ICONE_DISCRETO, className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <SidebarSimpleIcon aria-hidden="true" />
      <span className="sr-only">Alternar barra lateral</span>
    </button>
  )
}

/** Busca da barra: abre a paleta de comandos (atalho Ctrl/Cmd + tecla). */
function SidebarSearch({
  className,
  shortcut = "K",
  children,
  ...props
}: React.ComponentProps<"button"> & {
  shortcut?: string
}) {
  const [open, setOpen] = React.useState(false)
  const { state } = useSidebar()

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toUpperCase() === shortcut && (e.metaKey || e.ctrlKey)) {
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
        "press centro-otico flex h-12 w-full items-center gap-2 rounded-full border border-ink bg-mist-100 px-3 font-sans text-ui text-ink-muted hover:bg-mist-200 hover:text-ink [&>svg]:size-5 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-12 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0",
        className
      )}
      aria-label="Buscar"
      onClick={() => setOpen(true)}
      {...props}
    >
      <MagnifyingGlassIcon aria-hidden="true" />

      <span className="flex-1 text-left group-data-[collapsible=icon]:hidden" aria-hidden="true">
        Buscar
      </span>

      <span className="flex items-center gap-1 text-caption group-data-[collapsible=icon]:hidden" aria-hidden="true">
        <kbd className="rounded-full bg-paper px-2 py-0.5 font-sans">Ctrl</kbd>
        <span>+</span>
        <kbd className="rounded-full bg-paper px-2 py-0.5 font-sans">{shortcut}</kbd>
      </span>
    </button>
  )

  return (
    <>
      {state === "collapsed" ? (
        <Tooltip>
          <TooltipTrigger asChild>{searchButton}</TooltipTrigger>
          <TooltipContent side="right" align="center">
            Buscar (Ctrl + {shortcut})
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
function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Alternar barra lateral"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Alternar barra lateral"
      className={cn(
        "absolute inset-y-0 -right-4 z-20 hidden w-4 -translate-x-1/2 pointer-fine:sm:flex after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 hover:after:bg-mist-200",
        "cursor-w-resize [[data-state=collapsed]_&]:cursor-e-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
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
        "relative flex w-full min-w-0 flex-1 flex-col bg-paper",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-lg md:peer-data-[variant=inset]:shadow-float md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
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
  return <div data-slot="sidebar-footer" data-sidebar="footer" className={cn("flex flex-col gap-2 p-2", className)} {...props} />
}

/** Fio horizontal dentro da barra. */
function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      suave
      className={cn("mx-2 data-[orientation=horizontal]:w-auto", className)}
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
        "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-2 group-data-[collapsible=icon]:overflow-hidden",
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

/** Rótulo da seção: caixa alta, como todo rótulo do site. */
function SidebarGroupLabel({ className, asChild = false, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "text-leitura-rotulo flex h-8 shrink-0 items-center rounded-sm px-3 text-ink-muted transition-[margin] duration-base ease-out motion-reduce:transition-none [&>svg]:size-5 [&>svg]:shrink-0",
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
      className={cn(ICONE_DISCRETO, "absolute right-0 top-0 group-data-[collapsible=icon]:hidden", className)}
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
    "press centro-otico peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-full border border-transparent px-3 text-left font-sans text-ui font-normal text-ink-muted",
    "hover:bg-mist-50 hover:text-ink active:bg-mist-50 active:text-ink",
    "data-[active=true]:bg-mist-100 data-[active=true]:font-medium data-[active=true]:text-ink",
    "data-[state=open]:hover:bg-mist-50 data-[state=open]:hover:text-ink",
    // desabilitado: fio tracejado, sem opacity (IDV-03)
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink disabled:hover:bg-transparent",
    "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:border-dashed aria-disabled:border-ink",
    "group-has-data-[sidebar=menu-action]/menu-item:pr-12",
    "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden",
    "[&>span:last-child]:truncate [&>svg]:size-5 [&>svg]:shrink-0 cursor-pointer",
  ].join(" "),
  {
    variants: {
      size: {
        xs: "h-11 group-data-[collapsible=icon]:size-11!",
        sm: "h-11 group-data-[collapsible=icon]:size-11!",
        default: "h-12 group-data-[collapsible=icon]:size-12!",
        lg: "h-14 group-data-[collapsible=icon]:size-14!",
      },
    },
    defaultVariants: { size: "default" },
  }
)

/** Botão de navegação; com `tooltip`, mostra a dica quando a barra está recolhida. */
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  outlined = false,
  size = "default",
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
      className={cn(sidebarMenuButtonVariants({ size }), outlined && "border-mist-200 hover:border-ink", className)}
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
        ICONE_DISCRETO,
        "absolute right-0 peer-hover/menu-button:text-ink",
        "peer-data-[size=xs]/menu-button:top-0 peer-data-[size=sm]/menu-button:top-0 peer-data-[size=default]/menu-button:top-0.5 peer-data-[size=lg]/menu-button:top-1.5",
        "group-data-[collapsible=icon]:hidden",
        // Só some com mouse; no toque a ação fica sempre à mostra.
        showOnHover &&
          "peer-data-[active=true]/menu-button:text-ink group-focus-within/menu-item:visible group-hover/menu-item:visible data-[state=open]:visible pointer-fine:md:invisible",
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
        "pointer-events-none absolute right-2 top-1/2 flex h-6 min-w-6 -translate-y-1/2 select-none items-center justify-center rounded-full bg-mist-100 px-1.5 font-sans text-caption font-medium tabular-nums text-ink",
        "peer-data-[active=true]/menu-button:bg-paper",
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
      className={cn("flex h-11 items-center gap-2 rounded-full px-3", className)}
      {...props}
    >
      {showIcon && <Skeleton className="size-5 rounded-full" data-sidebar="menu-skeleton-icon" />}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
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
        variant === "inset" && "ml-4 mr-0 border-l border-mist-200 px-2 py-1",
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
        "press centro-otico flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-full border border-transparent px-3 text-left font-sans text-ink-muted",
        "hover:bg-mist-50 hover:text-ink active:bg-mist-50 active:text-ink",
        "data-[active=true]:bg-mist-100 data-[active=true]:font-medium data-[active=true]:text-ink",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink",
        "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:border-dashed aria-disabled:border-ink",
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

export type SidebarMenuCollapsibleProps = Omit<React.ComponentProps<typeof Collapsible>, "asChild" | "children"> & {
  label: string
  icon?: React.ReactNode
  /** Estado vindo do app; abre o grupo (não controlado) quando passa a ativo. */
  isActive?: boolean
  size?: React.ComponentProps<typeof SidebarMenuButton>["size"]
  children: React.ReactNode
}

/** Grupo expansível com suporte ao modo ícone e uma seta de disclosure. */
function SidebarMenuCollapsible({
  label,
  icon,
  isActive = false,
  size = "default",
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
              className="ml-auto size-4! shrink-0 transition-transform duration-base ease-in-out group-data-[collapsible=icon]:hidden group-data-[state=open]/sidebar-menu-collapsible:rotate-180 motion-reduce:transition-none"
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
  useSidebar,
}
