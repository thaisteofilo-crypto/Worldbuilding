"use client"

import * as React from "react"
import {
  BellIcon,
  ChatCenteredDotsIcon,
  CrownIcon,
  FileTextIcon,
  StarIcon,
  UserIcon,
  type Icon,
} from "@phosphor-icons/react"

import { useNotificationBar } from "@/components/ui/notification-bar"
import { cn } from "@/lib/utils"

/*
 * Cartão de notificação. Estrutura do
 * @overlens/legacy-components/core/notification-card (NotificationCard com
 * variantes de ícone, Cover, Header, Avatar, Title com título nativo quando
 * truncado, Time relativo, Status, Description, Actions, Icon; marca como
 * lida ao passar o mouse). Trocas para o Korú:
 * - cartão de papel com fio: mist-200 quando lida, tinta (ink) quando não
 *   lida, no lugar da borda de gradiente girando (border-travel); a cor
 *   nunca carrega o estado sozinha: a linha de status diz "Não lida";
 * - hover mist-50 só com mouse; `.press-grande` (0.98) no toque;
 * - marca como lida ao entrar com o ponteiro (como no legacy) e também ao
 *   receber foco por teclado;
 * - raio 12px, mist-100 na capa, ink-muted no texto secundário;
 * - horários formatados em pt-BR.
 * Precisa estar dentro de um <NotificationBar>.
 */

type NotificationCardVariant = "follow" | "comment" | "post" | "like" | "mention" | "achievement" | "system"

const variantIconMap: Record<NotificationCardVariant, { Icon: Icon; weight?: "fill" }> = {
  follow: { Icon: UserIcon },
  comment: { Icon: ChatCenteredDotsIcon, weight: "fill" },
  post: { Icon: FileTextIcon, weight: "fill" },
  like: { Icon: StarIcon, weight: "fill" },
  mention: { Icon: UserIcon },
  achievement: { Icon: CrownIcon, weight: "fill" },
  system: { Icon: BellIcon, weight: "fill" },
}

const NotificationCardContext = React.createContext<{
  isUnread: boolean
  variant: NotificationCardVariant
}>({ isUnread: false, variant: "system" })

/**
 * Cartão de notificação do sistema. Conteúdo: capa (opcional), título,
 * descrição, horário relativo (hoje: hora; ontem: "Ontem"; esta semana: dia
 * da semana; antes: data curta) e ações contextuais (ex.: Aceitar/Recusar).
 */
function NotificationCard({
  className,
  unread = false,
  variant = "system",
  id,
  children,
  onPointerEnter,
  onFocus,
  ...props
}: React.ComponentProps<"div"> & {
  unread?: boolean
  variant?: NotificationCardVariant
  id?: string
}) {
  const { allRead, registerUnread, markAsRead } = useNotificationBar()
  const [read, setRead] = React.useState(false)
  const autoId = React.useId()
  const cardId = id ?? autoId
  const isUnread = unread && !read && !allRead

  React.useEffect(() => {
    if (unread) registerUnread(cardId)
  }, [unread, cardId, registerUnread])

  function marcarLida() {
    if (isUnread) {
      setRead(true)
      markAsRead(cardId)
    }
  }

  return (
    <div
      id={id}
      data-slot="notification-card"
      data-unread={isUnread ? "" : undefined}
      className={cn(
        "press-grande relative flex shrink-0 cursor-pointer flex-col gap-2 rounded-md border bg-paper p-3 font-sans text-ui text-ink hover:bg-mist-50",
        isUnread ? "border-ink" : "border-mist-200",
        className
      )}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        marcarLida()
      }}
      onFocus={(e) => {
        onFocus?.(e)
        marcarLida()
      }}
      {...props}
    >
      <NotificationCardContext.Provider value={{ isUnread, variant }}>
        <span className="relative z-10 flex flex-col gap-2">{children}</span>
      </NotificationCardContext.Provider>
    </div>
  )
}

/** Capa opcional; aceita `src` ou um fundo próprio (ex.: var(--color-jun)). */
function NotificationCardCover({
  className,
  src,
  alt = "",
  ...props
}: React.ComponentProps<"div"> & {
  src?: string
  alt?: string
}) {
  return (
    <div
      data-slot="notification-card-cover"
      className={cn("relative h-24 w-full shrink-0 overflow-hidden rounded-sm bg-mist-100", className)}
      {...props}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" />
      )}
    </div>
  )
}

/** Linha com o título e o horário. */
function NotificationCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="notification-card-header" className={cn("flex items-center justify-between gap-5", className)} {...props} />
}

/** Título; truncado com reticências, e o texto completo vai no title nativo. */
function NotificationCardTitle({ className, children, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [titleText, setTitleText] = React.useState<string | undefined>(undefined)

  React.useEffect(() => {
    const el = ref.current
    if (el && el.scrollWidth > el.clientWidth) {
      setTitleText(el.textContent ?? undefined)
    } else {
      setTitleText(undefined)
    }
  }, [children])

  return (
    <div
      ref={ref}
      data-slot="notification-card-title"
      title={titleText}
      className={cn("flex min-w-0 items-center gap-1 truncate pl-0.5 text-ui font-medium text-ink", className)}
      {...props}
    >
      {children}
    </div>
  )
}

/** Horário relativo: passe `date` (cálculo automático) ou `children` (texto manual). */
function NotificationCardTime({
  className,
  date,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  date?: Date
}) {
  const label = children ?? (date ? formatRelativeTime(date) : undefined)

  return (
    <span data-slot="notification-card-time" className={cn("shrink-0 text-caption font-medium text-ink-muted", className)} {...props}>
      {label}
    </span>
  )
}

/** "Não lida" (com ponto) ou o horário, quando já lida. */
function NotificationCardStatus({ className, date, ...props }: React.ComponentProps<"span"> & { date?: Date }) {
  const { isUnread } = React.useContext(NotificationCardContext)
  const timeLabel = date ? formatRelativeTime(date) : undefined

  return (
    <span
      data-slot="notification-card-status"
      className={cn(
        "flex shrink-0 items-center gap-1.5 text-caption font-medium",
        isUnread ? "text-ink" : "text-ink-muted",
        className
      )}
      {...props}
    >
      {isUnread ? (
        <>
          Não lida
          <span aria-hidden="true" className="size-2 rounded-full bg-destaque" />
        </>
      ) : (
        timeLabel
      )}
    </span>
  )
}

/** Descrição: 2 linhas; ao passar o mouse expande para ler inteira. */
function NotificationCardDescription({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="notification-card-description"
      className={cn("line-clamp-2 pl-1 text-ui leading-relaxed text-ink-muted hover:line-clamp-none", className)}
      {...props}
    >
      {children}
    </p>
  )
}

/** Ações do cartão (botões de 44px). */
function NotificationCardActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="notification-card-actions" className={cn("flex gap-1", className)} {...props} />
}

/** Espaço de avatar; vai no Header, antes do título. */
function NotificationCardAvatar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="notification-card-avatar" className={cn("shrink-0", className)} {...props} />
}

/** Ícone da variante; vai dentro do Title. */
function NotificationCardIcon({ className, ...props }: React.ComponentProps<"svg">) {
  const { variant } = React.useContext(NotificationCardContext)
  const { Icon, weight } = variantIconMap[variant]
  return <Icon aria-hidden="true" data-slot="notification-card-icon" weight={weight} className={cn("size-5 shrink-0", className)} {...props} />
}

function formatRelativeTime(date: Date): string {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.floor((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  if (diffDays === 1) {
    return "Ontem"
  }

  if (diffDays < 7) {
    return date.toLocaleDateString("pt-BR", { weekday: "long" })
  }

  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" })
}

export {
  NotificationCard,
  NotificationCardActions,
  NotificationCardAvatar,
  NotificationCardCover,
  NotificationCardDescription,
  NotificationCardHeader,
  NotificationCardIcon,
  NotificationCardStatus,
  NotificationCardTime,
  NotificationCardTitle,
}

export type { NotificationCardVariant }
