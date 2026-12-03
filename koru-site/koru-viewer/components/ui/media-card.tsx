"use client"

import * as React from "react"
import { CheckIcon } from "@phosphor-icons/react"
import { cva, type VariantProps } from "class-variance-authority"

import { BackgroundMedia } from "@/components/ui/banner"
import { InertShell } from "@/components/ui/inert-shell"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/*
 * Cartão de mídia: imagem separada do título e dos metadados. Estrutura do
 * @overlens/legacy-components/core/media-card (MediaCard vertical e
 * horizontal, variantes default/compact, `active`; Image, Badge, Content,
 * Title, Meta com separador de ponto, MetaItem, MetaAuthor, MetaAction,
 * Check, Description, Grid; modo `skeleton` com quatro silhuetas). Trocas
 * para o Korú:
 * - imagem em areia (mist-100) com raio de 24px (vertical) ou 12px
 *   (horizontal); `active` = fio de tinta de 2px; hover = véu de papel em
 *   150ms (sem transição de 500ms);
 * - título de obra em Inter Tight 300 (text-obra) no default e Hanken 500
 *   no compact; metadados em ink-muted; o título, o autor e a ação dos
 *   metadados têm alvo de 44px (min-h-11);
 * - o "check" redondo ganhou alvo de 44px (o círculo visível de 20px fica
 *   dentro): marcado = tinta com papel; desmarcado = papel com fio de tinta;
 * - sem anel de foco do shadcn: o foco é o contorno da camada base (A11Y-03);
 * - mídia de fundo (imagem, vídeo ou cor) vem do BackgroundMedia do banner;
 *   saiu o gradiente animado;
 * - `skeleton` virou uma prop simples (boolean) com `mode`, sem o tipo
 *   discriminado do legacy.
 */

type MediaCardVariant = "default" | "compact"
type MediaCardOrientation = "vertical" | "horizontal"

const MediaCardContext = React.createContext<{
  variant: MediaCardVariant
  orientation: MediaCardOrientation
  active: boolean
  titleId: string
}>({
  variant: "default",
  orientation: "vertical",
  active: false,
  titleId: "",
})

const mediaCardVariants = cva("group flex cursor-pointer font-sans text-ink", {
  variants: {
    variant: {
      default: "text-ui",
      compact: "text-caption",
    },
    orientation: {
      vertical: "flex-col",
      horizontal: "flex-row items-center gap-3",
    },
  },
  compoundVariants: [
    { orientation: "vertical", variant: "compact", class: "w-full max-w-[180px] min-w-[120px]" },
    { orientation: "vertical", variant: "default", class: "w-full" },
  ],
  defaultVariants: {
    variant: "default",
    orientation: "vertical",
  },
})

// Proporção da imagem por variante (vertical).
const imageAspectMap: Record<MediaCardVariant, string> = {
  default: "aspect-video",
  compact: "aspect-square",
}

// Imagem horizontal: dimensões fixas em qualquer variante.
const HORIZONTAL_IMAGE_CLASSES = "aspect-video min-w-[140px] w-[140px] sm:w-[160px]"

/** Silhuetas do esqueleto, uma por forma do cartão. */
type MediaCardSkeletonMode = "vertical-default" | "vertical-portrait" | "vertical-compact" | "horizontal"

type MediaCardFilledProps = React.ComponentProps<"article"> &
  VariantProps<typeof mediaCardVariants> & { active?: boolean; skeleton?: false }

type MediaCardSkeletonProps = {
  skeleton: true
  mode?: MediaCardSkeletonMode
  hasDescription?: boolean
  active?: boolean
  className?: string
  style?: React.CSSProperties
  id?: string
} & Record<`data-${string}`, unknown> &
  Record<`aria-${string}`, unknown>

type MediaCardProps = MediaCardFilledProps | MediaCardSkeletonProps

/**
 * Cartão de mídia. `orientation="horizontal"` põe a imagem à esquerda e o
 * texto à direita (listas de aulas); `active` marca o item atual. A largura
 * vem do contêiner. Com `skeleton` e `mode`, mostra a silhueta.
 */
function MediaCard(props: MediaCardProps) {
  if (props.skeleton === true) {
    const { skeleton: _skeleton, mode = "vertical-default", hasDescription = false, active = false, className, ...rest } = props
    void _skeleton
    return (
      <MediaCardSkeletonView mode={mode} hasDescription={hasDescription} active={active} className={className} {...rest} />
    )
  }
  return <MediaCardFilledView {...props} />
}

function MediaCardFilledView({
  className,
  variant = "default",
  orientation = "vertical",
  active = false,
  children,
  skeleton: _skeleton,
  ...props
}: MediaCardFilledProps) {
  void _skeleton
  const titleId = React.useId()

  return (
    <MediaCardContext
      value={{
        variant: variant ?? "default",
        orientation: orientation ?? "vertical",
        active,
        titleId,
      }}
    >
      <article
        data-slot="media-card"
        data-variant={variant}
        data-orientation={orientation}
        data-active={active || undefined}
        className={cn(mediaCardVariants({ variant, orientation }), className)}
        {...props}
      >
        {children}
      </article>
    </MediaCardContext>
  )
}

type MediaCardSkeletonViewProps = {
  mode: MediaCardSkeletonMode
  hasDescription: boolean
  active: boolean
  className?: string
  style?: React.CSSProperties
  id?: string
}

function MediaCardSkeletonView(props: MediaCardSkeletonViewProps) {
  if (props.mode === "horizontal") {
    return <MediaCardSkeletonHorizontal {...props} />
  }
  return <MediaCardSkeletonVertical {...props} />
}

/** As três silhuetas verticais dividem estrutura; mudam proporção, largura e respiro. */
function MediaCardSkeletonVertical({
  mode,
  hasDescription: _hasDescription,
  active: _active,
  className,
  style,
  id,
  ...rest
}: MediaCardSkeletonViewProps) {
  void _hasDescription
  void _active
  const isCompact = mode === "vertical-compact"
  const isPortrait = mode === "vertical-portrait"

  const imageAspect = isPortrait ? "aspect-[2/3]" : isCompact ? "aspect-square" : "aspect-video"
  const rootWidth = isCompact ? "w-full max-w-[180px] min-w-[120px] text-caption" : "w-full text-ui"
  const contentPad = isCompact ? "pt-4" : "pt-3"
  const titleSize = isCompact ? "h-3.5 w-[85%]" : "h-4 w-[80%]"

  return (
    <InertShell
      as="article"
      className={cn("group flex flex-col", rootWidth, className)}
      style={style}
      id={id}
      data-slot="media-card"
      data-mode={mode}
      {...rest}
    >
      <div data-slot="media-card-image" className={cn("relative w-full shrink-0 overflow-hidden rounded-lg", imageAspect)}>
        <Skeleton className="absolute inset-0 size-full rounded-[inherit]" />
      </div>

      <div data-slot="media-card-content" className={cn("mt-1 flex min-w-0 flex-col gap-1 px-1", contentPad)}>
        <Skeleton className={titleSize} />
        <div data-slot="media-card-meta" className="flex items-center gap-x-1.5 pt-2">
          <Skeleton className="h-3 w-16" />
          {!isCompact && (
            <>
              <span aria-hidden="true" className="select-none text-[0.5em] leading-none text-ink-muted">
                ·
              </span>
              <Skeleton className="h-3 w-20" />
            </>
          )}
        </div>
      </div>
    </InertShell>
  )
}

function MediaCardSkeletonHorizontal({
  active,
  hasDescription,
  mode: _mode,
  className,
  style,
  id,
  ...rest
}: MediaCardSkeletonViewProps) {
  void _mode
  return (
    <InertShell
      as="article"
      className={cn("group flex flex-row items-center gap-3 text-caption", className)}
      style={style}
      id={id}
      data-slot="media-card"
      data-mode="horizontal"
      data-active={active || undefined}
      {...rest}
    >
      <div
        data-slot="media-card-image"
        className={cn(
          "relative aspect-video w-[140px] min-w-[140px] shrink-0 overflow-hidden rounded-md sm:w-[160px]",
          active && "border-2 border-ink"
        )}
      >
        <Skeleton className="absolute inset-0 size-full rounded-[inherit]" />
        <div
          aria-hidden="true"
          data-slot="media-card-check"
          className="absolute left-2 top-2 z-20 size-5 rounded-full border-2 border-ink bg-paper"
        />
      </div>
      <div data-slot="media-card-content" className="flex min-w-0 flex-1 flex-col gap-1">
        <div data-slot="media-card-meta" className="flex items-center gap-x-1.5">
          <Skeleton className="h-3 w-16" />
          <span aria-hidden="true" className="select-none text-[0.5em] leading-none text-ink-muted">
            ·
          </span>
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-3.5 w-full" />
        {!hasDescription && <Skeleton className="h-3.5 w-[70%]" />}
        {hasDescription && (
          <div data-slot="media-card-description" className="flex flex-col gap-1 pt-0.5">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-[85%]" />
          </div>
        )}
      </div>
    </InertShell>
  )
}

/** Área da imagem: proporção pela variante; imagem, vídeo ou cor; areia quando vazia. */
function MediaCardImage({
  className,
  src,
  alt = "",
  poster,
  color,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  src?: string
  alt?: string
  poster?: string
  color?: string
}) {
  const { variant, orientation, active } = React.useContext(MediaCardContext)

  return (
    <div
      data-slot="media-card-image"
      className={cn(
        "relative shrink-0 cursor-pointer overflow-hidden bg-mist-100",
        orientation === "horizontal" ? "rounded-md" : "rounded-lg",
        orientation === "horizontal" ? HORIZONTAL_IMAGE_CLASSES : ["w-full", imageAspectMap[variant]],
        active && "border-2 border-ink",
        className
      )}
      {...props}
    >
      <BackgroundMedia src={src} alt={alt} poster={poster} color={color} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-transparent transition-colors duration-fast ease-suave group-hover:bg-paper/20"
      />
      {children}
    </div>
  )
}

/** Selo sobre a imagem (use o Badge do Korú). */
function MediaCardBadge({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="media-card-badge" className={cn("absolute right-2 top-2 z-10", className)} {...props} />
}

/** Texto abaixo (vertical) ou ao lado (horizontal) da imagem. */
function MediaCardContent({ className, ...props }: React.ComponentProps<"div">) {
  const { variant, orientation } = React.useContext(MediaCardContext)

  return (
    <div
      data-slot="media-card-content"
      className={cn(
        "group/content flex min-w-0 flex-col gap-1",
        orientation === "horizontal" ? "flex-1 px-0 py-0" : cn("px-1", variant === "compact" ? "pt-4" : "pt-3"),
        className
      )}
      {...props}
    />
  )
}

/** Título: uma linha com reticências (duas na horizontal sem descrição). É um botão. */
function MediaCardTitle({ className, children, ...props }: React.ComponentProps<"button">) {
  const { variant, orientation, titleId } = React.useContext(MediaCardContext)
  const titleText = typeof children === "string" ? children : undefined

  return (
    <button
      type="button"
      id={titleId}
      data-slot="media-card-title"
      title={titleText}
      className={cn(
        "min-h-11 w-fit max-w-full cursor-pointer rounded-sm py-2 text-left text-ink leading-[1.2]",
        "transition-colors duration-fast ease-suave",
        orientation === "horizontal"
          ? "line-clamp-2 group-has-[[data-slot=media-card-description]]/content:line-clamp-1"
          : "line-clamp-1",
        variant === "compact" ? "font-sans text-ui font-medium" : "font-display text-obra font-light",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/** Linha de metadados (categoria, autora, data, tempo de leitura) com ponto separador. */
function MediaCardMeta({ className, children, ...props }: React.ComponentProps<"div">) {
  const items = React.Children.toArray(children).filter(Boolean)

  return (
    <div
      data-slot="media-card-meta"
      className={cn("flex flex-nowrap items-center gap-x-1.5 overflow-hidden whitespace-nowrap font-sans text-ui", className)}
      {...props}
    >
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <span aria-hidden="true" className="select-none text-[0.5em] leading-none text-ink-muted">
              ·
            </span>
          )}
          {item}
        </React.Fragment>
      ))}
    </div>
  )
}

/** Metadado sem ação (data, tempo de leitura), em ink-muted. */
function MediaCardMetaItem({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="media-card-meta-item"
      className={cn("text-[length:inherit] leading-relaxed text-ink-muted", className)}
      {...props}
    />
  )
}

/** Nome de pessoa nos metadados; botão com alvo de 44px. */
function MediaCardMetaAuthor({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="media-card-meta-author"
      className={cn(
        "inline-flex min-h-11 min-w-0 cursor-pointer items-center truncate rounded-sm text-[length:inherit] font-medium leading-relaxed text-ink-muted hover:text-ink",
        "transition-colors duration-fast ease-suave",
        className
      )}
      {...props}
    />
  )
}

/** Metadado interativo (categoria, autora); botão com alvo de 44px. */
function MediaCardMetaAction({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="media-card-meta-action"
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center rounded-sm text-[length:inherit] font-medium leading-relaxed text-ink-muted hover:text-ink",
        "transition-colors duration-fast ease-suave",
        className
      )}
      {...props}
    />
  )
}

/**
 * Marca redonda no canto superior esquerdo da imagem; deve ficar dentro de
 * MediaCardImage. Alvo de 44px com o círculo de 20px dentro.
 */
function MediaCardCheck({
  className,
  checked = false,
  onCheckedChange,
  ...props
}: Omit<React.ComponentProps<"div">, "onChange"> & {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}) {
  const { titleId } = React.useContext(MediaCardContext)

  return (
    <div
      role="checkbox"
      tabIndex={0}
      aria-checked={checked}
      aria-labelledby={titleId || undefined}
      data-slot="media-card-check"
      className={cn("absolute left-0 top-0 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full", className)}
      onClick={(e) => {
        e.stopPropagation()
        onCheckedChange?.(!checked)
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault()
          e.stopPropagation()
          onCheckedChange?.(!checked)
        }
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-5 place-content-center rounded-full border-2 border-ink transition-colors duration-fast ease-suave",
          checked ? "bg-ink text-paper" : "bg-paper"
        )}
      >
        {checked && <CheckIcon className="size-3" weight="bold" />}
      </span>
    </div>
  )
}

/** Descrição: texto secundário abaixo do título, em 1 linha. */
function MediaCardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="media-card-description"
      className={cn("pointer-events-none line-clamp-1 text-ui leading-[1.4] text-ink-muted", className)}
      {...props}
    />
  )
}

/**
 * Grade responsiva: `auto-fill` + `minmax`, então os cartões dividem o
 * espaço e quebram em mais ou menos colunas. `--media-card-grid-min`
 * (280px por padrão) define a largura mínima antes de quebrar; troque por
 * `style` ou `className` para ajustar a densidade.
 */
function MediaCardGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="media-card-grid"
      className={cn("grid grid-cols-[repeat(auto-fill,minmax(min(100%,var(--media-card-grid-min,280px)),1fr))] gap-4", className)}
      {...props}
    />
  )
}

export {
  MediaCard,
  MediaCardBadge,
  MediaCardCheck,
  MediaCardContent,
  MediaCardDescription,
  MediaCardGrid,
  MediaCardImage,
  MediaCardMeta,
  MediaCardMetaAction,
  MediaCardMetaAuthor,
  MediaCardMetaItem,
  MediaCardTitle,
  mediaCardVariants,
}
export type { MediaCardProps, MediaCardSkeletonMode }
