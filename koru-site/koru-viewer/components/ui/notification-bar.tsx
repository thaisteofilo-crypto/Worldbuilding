"use client"

import * as React from "react"
import { ArrowLeftIcon, CheckIcon, ClockCounterClockwiseIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useIsMobile } from "@/lib/ui/sidebar-context"
import { cn } from "@/lib/utils"

/*
 * Barra de notificações: painel ancorado no gatilho (desktop) e tela cheia
 * (celular). Estrutura do @overlens/legacy-components/core/notification-bar
 * (NotificationBar com estado de lidas/concluídas, Trigger, Content, Header,
 * Title, ReadAll, ClearAll, Body com estado vazio, Tabs, TabContent, Footer,
 * useNotificationBar). Trocas para o Korú:
 * - desktop: Popover do Korú (papel, fio mist-200, raio 12px, shadow-float;
 *   entrada 0.96 → 1 em 200ms por data-koru-menu); celular: Sheet do Korú
 *   pela direita, em largura total, com foco preso e fundo inert (A11Y-05),
 *   no lugar do portal manual com animate-in/out;
 * - ações em botão secundário em círculo de 44px com dica (Tooltip); o
 *   ponto de "não lidas" é estático em destaque (fev) e há contagem para
 *   leitor de tela, sem `animate-ping` (a cor não carrega o estado sozinha);
 * - abas são as do Korú (pílulas); rótulos de aba em props (pt-BR por padrão);
 * - sem preto, sem dark, sem anel de foco do shadcn.
 */

const NotificationBarContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
  allRead: boolean
  markAllAsRead: () => void
  cleared: boolean
  clearAll: () => void
  unreadCount: number
  registerUnread: (id: string) => void
  markAsRead: (id: string) => void
  titleId: string
  isMobile: boolean
}>({
  open: false,
  onOpenChange: () => {},
  allRead: false,
  markAllAsRead: () => {},
  cleared: false,
  clearAll: () => {},
  unreadCount: 0,
  registerUnread: () => {},
  markAsRead: () => {},
  titleId: "",
  isMobile: false,
})

/** Estado da barra: aberta, lidas, concluídas, contagem de não lidas. */
function useNotificationBar() {
  return React.useContext(NotificationBarContext)
}

type NotificationBarProps = {
  children?: React.ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  modal?: boolean
}

/** Raiz: popover no desktop, sheet de tela cheia no celular. */
function NotificationBar({ children, defaultOpen, open: openProp, onOpenChange: onOpenChangeProp, modal }: NotificationBarProps) {
  const isMobile = useIsMobile()
  const [open, setOpen] = React.useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const isOpen = controlled ? openProp : open
  const onOpenChange = React.useCallback(
    (next: boolean) => {
      if (!controlled) setOpen(next)
      onOpenChangeProp?.(next)
    },
    [controlled, onOpenChangeProp]
  )

  const titleId = React.useId()
  const [unreadIds, setUnreadIds] = React.useState<Set<string>>(new Set())
  const [allRead, setAllRead] = React.useState(false)
  const [cleared, setCleared] = React.useState(false)

  const registerUnread = React.useCallback((id: string) => {
    setUnreadIds((prev) => new Set(prev).add(id))
  }, [])

  const markAsRead = React.useCallback((id: string) => {
    setUnreadIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  const markAllAsRead = React.useCallback(() => {
    setAllRead(true)
    setUnreadIds(new Set())
  }, [])

  const clearAll = React.useCallback(() => {
    setCleared(true)
    setAllRead(true)
    setUnreadIds(new Set())
  }, [])

  return (
    <NotificationBarContext.Provider
      value={{
        open: isOpen,
        onOpenChange,
        allRead,
        markAllAsRead,
        cleared,
        clearAll,
        unreadCount: unreadIds.size,
        registerUnread,
        markAsRead,
        titleId,
        isMobile,
      }}
    >
      <TooltipProvider>
        {isMobile ? (
          <Sheet data-slot="notification-bar" open={isOpen} onOpenChange={onOpenChange}>
            {children}
          </Sheet>
        ) : (
          <Popover data-slot="notification-bar" open={isOpen} onOpenChange={onOpenChange} modal={modal}>
            {children}
          </Popover>
        )}
      </TooltipProvider>
    </NotificationBarContext.Provider>
  )
}

/** Elemento que abre a barra (use um botão de 44px). */
function NotificationBarTrigger({ children, ...props }: React.ComponentProps<"button">) {
  const { isMobile } = React.useContext(NotificationBarContext)
  const Trigger = isMobile ? SheetTrigger : PopoverTrigger
  return (
    <Trigger data-slot="notification-bar-trigger" asChild {...props}>
      {children}
    </Trigger>
  )
}

/** Painel das notificações. Tela cheia no celular. */
function NotificationBarContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const { isMobile, titleId } = React.useContext(NotificationBarContext)

  if (isMobile) {
    return (
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        data-slot="notification-bar-content"
        data-mobile=""
        className={cn("w-dvw max-w-none gap-0 rounded-none p-0", className)}
      >
        {children}
      </SheetContent>
    )
  }

  return (
    <PopoverContent
      data-slot="notification-bar-content"
      aria-labelledby={titleId}
      align="center"
      sideOffset={4}
      collisionPadding={{ right: 12 }}
      className={cn(
        "flex h-[min(32rem,calc(100dvh-4rem))] w-80 max-w-[calc(100vw-1rem)] flex-col p-0 outline-hidden",
        className
      )}
      {...props}
    >
      {children}
    </PopoverContent>
  )
}

/** Cabeçalho com o título e as ações de lote. */
function NotificationBarHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { isMobile } = React.useContext(NotificationBarContext)

  return (
    <div
      data-slot="notification-bar-header"
      className={cn("flex shrink-0 items-center justify-between pr-2 pt-4", isMobile ? "pb-2 pl-2" : "pb-4 pl-4", className)}
      {...props}
    />
  )
}

/** Título da barra; no celular vem com a seta de voltar. */
function NotificationBarTitle({ className, children, ...props }: React.ComponentProps<"h2">) {
  const { isMobile, onOpenChange, titleId } = React.useContext(NotificationBarContext)

  const titulo = (
    <h2
      data-slot="notification-bar-title"
      className={cn("font-display text-obra font-light text-ink", className)}
      {...(isMobile ? {} : { id: titleId })}
      {...props}
    >
      {children}
    </h2>
  )

  if (!isMobile) return titulo

  return (
    <div className="flex items-center gap-2">
      <Button variant="secundaria" size="icone" aria-label="Voltar" onClick={() => onOpenChange(false)}>
        <ArrowLeftIcon aria-hidden="true" weight="bold" />
      </Button>
      {/* O Sheet exige um SheetTitle: ele leva o título (e o id do aria-labelledby). */}
      <SheetTitle asChild className="font-display text-obra font-light normal-case tracking-normal">
        {titulo}
      </SheetTitle>
    </div>
  )
}

/** Botão que marca todas as notificações como lidas. */
function NotificationBarReadAll({ className, type = "button", ...props }: React.ComponentProps<typeof Button>) {
  const { unreadCount, markAllAsRead } = React.useContext(NotificationBarContext)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="relative inline-flex">
          <Button
            data-slot="notification-bar-resolve-all"
            variant="secundaria"
            size="icone"
            aria-label="Marcar como lidas"
            className={cn(className)}
            onClick={markAllAsRead}
            type={type}
            {...props}
          >
            <ClockCounterClockwiseIcon aria-hidden="true" />
          </Button>
          {unreadCount > 0 && (
            <span className="pointer-events-none absolute right-1 top-1 size-2.5 rounded-full border border-paper bg-destaque">
              <span className="sr-only">{unreadCount} não lidas</span>
            </span>
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent>Marcar como lidas</TooltipContent>
    </Tooltip>
  )
}

/** Botão que conclui (limpa) todas as notificações. */
function NotificationBarClearAll({ className, type = "button", ...props }: React.ComponentProps<typeof Button>) {
  const { clearAll } = React.useContext(NotificationBarContext)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="relative inline-flex">
          <Button
            data-slot="notification-bar-clear-all"
            variant="secundaria"
            size="icone"
            aria-label="Concluir todas"
            className={cn(className)}
            onClick={clearAll}
            type={type}
            {...props}
          >
            <CheckIcon aria-hidden="true" />
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>Concluir todas</TooltipContent>
    </Tooltip>
  )
}

/** Corpo rolável com os cartões. Vazio concluído mostra `emptyState`. */
function NotificationBarBody({
  className,
  children,
  emptyState,
  ...props
}: React.ComponentProps<"div"> & { emptyState?: React.ReactNode }) {
  const { isMobile, cleared } = React.useContext(NotificationBarContext)

  return (
    <div
      data-slot="notification-bar-body"
      className={cn(
        "flex flex-col gap-2.5 px-2 pb-2 pt-2",
        !isMobile && "flex-1 overflow-y-auto",
        cleared && "items-center justify-center pb-10",
        className
      )}
      {...props}
    >
      {cleared ? emptyState : children}
    </div>
  )
}

/** Abas por categoria (Geral / Amigos). */
function NotificationBarTabs({
  className,
  children,
  labelGeral = "Geral",
  labelAmigos = "Amigos",
  ...props
}: React.ComponentProps<typeof Tabs> & { labelGeral?: string; labelAmigos?: string }) {
  const { isMobile, unreadCount } = React.useContext(NotificationBarContext)

  return (
    <Tabs
      data-slot="notification-bar-tabs"
      defaultValue="general"
      className={cn("flex min-h-0 flex-1 flex-col", isMobile && "overflow-y-auto", className)}
      {...props}
    >
      <TabsList className={cn("w-full px-2.5 pb-0 pt-1", isMobile && "w-auto max-w-xs shrink-0 self-start")}>
        <TabsTrigger value="general">{labelGeral}</TabsTrigger>
        <TabsTrigger value="inbox" className="gap-1.5">
          {labelAmigos}
          {unreadCount > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-ink px-1.5 font-sans text-caption font-medium text-paper">
              {unreadCount}
            </span>
          )}
        </TabsTrigger>
      </TabsList>
      <div className={cn("grid grid-cols-[minmax(0,1fr)]", !isMobile && "min-h-0 flex-1")}>{children}</div>
    </Tabs>
  )
}

/** Rodapé com "Ver tudo". Some no celular (a tela cheia já mostra tudo). */
function NotificationBarFooter({ className, children, ...props }: React.ComponentProps<"div">) {
  const { isMobile } = React.useContext(NotificationBarContext)

  if (isMobile) return null

  return (
    <div
      data-slot="notification-bar-footer"
      className={cn("flex shrink-0 items-center justify-center border-t border-mist-200 p-2", className)}
      {...props}
    >
      {children ?? (
        <Button variant="secundaria" className="w-full">
          Ver tudo
        </Button>
      )}
    </div>
  )
}

/** Conteúdo de uma aba; as duas ficam montadas e se alternam por opacidade. */
function NotificationBarTabContent({ className, ...props }: React.ComponentProps<typeof TabsContent>) {
  return (
    <TabsContent
      data-slot="notification-bar-tab-content"
      forceMount
      className={cn(
        "flex min-h-0 flex-col [grid-area:1/1] data-[state=active]:z-10 data-[state=inactive]:invisible data-[state=inactive]:z-0",
        className
      )}
      {...props}
    />
  )
}

export {
  NotificationBar,
  NotificationBarBody,
  NotificationBarClearAll,
  NotificationBarContent,
  NotificationBarFooter,
  NotificationBarHeader,
  NotificationBarReadAll,
  NotificationBarTabContent,
  NotificationBarTabs,
  NotificationBarTitle,
  NotificationBarTrigger,
  useNotificationBar,
}
