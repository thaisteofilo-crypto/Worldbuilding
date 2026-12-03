"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { InertShell } from "@/components/ui/inert-shell"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/*
 * Banner de largura total. Estrutura do @overlens/legacy-components/core/banner
 * (Banner com tamanhos sm/md/lg; no celular dois blocos, imagem e conteúdo,
 * e do md para cima um bloco só com sobreposição; BannerImage com imagem,
 * vídeo ou cor; BannerOverlay, BannerContent, BannerTitle, BannerDescription
 * com quebra inteligente de linhas, BannerActions; modo `skeleton`).
 * Trocas para o Korú:
 * - só claro: fundo areia (mist-100), texto ink; a sobreposição é um véu de
 *   papel que clareia da esquerda para a direita para o texto ler sobre a
 *   imagem (sem preto, sem detecção de fundo claro/escuro, sem a variante
 *   "inverted" dos botões);
 * - raio 24px (lg) nos blocos; título em Inter Tight 300 (font-display
 *   font-light, escala de leitura) e descrição em Hanken;
 * - saiu o gradiente animado (`gradient`/banner-gradient): o fundo é imagem,
 *   vídeo ou uma `color` (use var(--color-*) da paleta; nunca mar, mai ou ago
 *   atrás de texto);
 * - vídeo: fade de 500ms; sob reduced-motion não toca (fica o 1º quadro);
 * - título sem ponto final; descrição com ponto final; a descrição cola as
 *   palavras curtas à seguinte (sem órfã) e equilibra as linhas;
 * - `skeleton` virou uma prop simples (boolean), sem o tipo discriminado do
 *   legacy: mostra a silhueta em InertShell com os esqueletos do Korú.
 * BackgroundMedia (imagem, vídeo ou cor) é exportado e reaproveitado por
 * MediaCard e Card3D.
 */

const bannerVariants = cva("", {
  variants: {
    size: {
      sm: "md:h-[280px]",
      md: "md:h-[400px]",
      lg: "md:h-[500px]",
    },
  },
  defaultVariants: { size: "md" },
})

const BannerContext = React.createContext({
  hasMedia: false,
  size: "md" as "sm" | "md" | "lg",
})

type BannerFilledProps = React.ComponentProps<"div"> &
  VariantProps<typeof bannerVariants> & { mobileImage?: boolean; skeleton?: false }

type BannerSkeletonProps = {
  skeleton: true
  size?: "sm" | "md" | "lg"
  mobileImage?: boolean
  className?: string
  style?: React.CSSProperties
  id?: string
} & Record<`data-${string}`, unknown> &
  Record<`aria-${string}`, unknown>

type BannerProps = BannerFilledProps | BannerSkeletonProps

/**
 * Banner. Celular: dois blocos (imagem e conteúdo). md+: um bloco só com
 * sobreposição. Com `skeleton`, mostra a silhueta enquanto carrega.
 */
function Banner(props: BannerProps) {
  if (props.skeleton === true) {
    const { skeleton: _skeleton, className, size, mobileImage = true, ...rest } = props
    void _skeleton
    return <BannerSkeletonView className={className} size={size ?? "md"} mobileImage={mobileImage} {...rest} />
  }

  return <BannerFilled {...props} />
}

function BannerFilled({
  className,
  size = "md",
  mobileImage = true,
  children,
  skeleton: _skeleton,
  ...props
}: BannerFilledProps) {
  void _skeleton
  const { imageChildren, contentChildren, hasMedia } = React.useMemo(() => {
    const imageChildren: React.ReactNode[] = []
    const contentChildren: React.ReactNode[] = []
    let hasMedia = false

    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        const slot = (child.type as unknown as Record<string, unknown>)?.displayName
        if (slot === "banner-image" || slot === "banner-overlay") {
          const childProps = child.props as Record<string, unknown>
          if (childProps.src) hasMedia = true
          imageChildren.push(child)
          return
        }
      }
      contentChildren.push(child)
    })

    return { imageChildren, contentChildren, hasMedia }
  }, [children])

  return (
    <div
      data-slot="banner"
      data-variant={size}
      className={cn("mx-auto w-full max-w-[1920px] p-3", className)}
      {...props}
    >
      <BannerContext value={{ hasMedia, size: size ?? "md" }}>
        {/* Celular */}
        <div data-slot="banner-mobile" className="flex flex-col md:hidden">
          {mobileImage && (
            <div className="relative h-48 shrink-0 overflow-hidden rounded-lg bg-mist-100">{imageChildren}</div>
          )}
          <div>{contentChildren}</div>
        </div>

        {/* Desktop */}
        <div
          data-slot="banner-desktop"
          className={cn("@container relative hidden w-full overflow-hidden rounded-lg bg-mist-100 md:block", bannerVariants({ size }))}
        >
          {imageChildren.length > 0 && <div className="absolute inset-0">{imageChildren}</div>}
          {contentChildren}
        </div>
      </BannerContext>
    </div>
  )
}

/**
 * Esqueleto: mesma estrutura de dois blocos (celular empilhado, desktop
 * sobreposto), então a troca por conteúdo não desloca nada.
 */
function BannerSkeletonView({
  className,
  size = "md",
  mobileImage = true,
  ...rest
}: Omit<BannerSkeletonProps, "skeleton">) {
  const safeSize = size ?? "md"

  const titleLine1 = safeSize === "sm" ? "h-8 w-[20%]" : safeSize === "lg" ? "h-12 w-[25%]" : "h-10 w-[25%]"
  const titleLine2 = safeSize === "sm" ? "h-4 w-[25%]" : safeSize === "lg" ? "h-6 w-[30%]" : "h-5 w-[25%]"
  const titleLine3 = safeSize === "sm" ? "h-4 w-[15%]" : safeSize === "lg" ? "h-6 w-[20%]" : "h-5 w-[15%]"
  const ctaButton = safeSize === "sm" ? "h-11 w-36" : safeSize === "lg" ? "h-12 w-44" : "h-11 w-40"

  return (
    <InertShell
      as="div"
      data-slot="banner"
      data-variant={safeSize}
      className={cn("mx-auto w-full max-w-[1920px] p-3", className)}
      {...(rest as Record<string, unknown>)}
    >
      <div data-slot="banner-skeleton-mobile" className="flex flex-col md:hidden">
        {mobileImage && (
          <div
            data-slot="banner-skeleton-mobile-image"
            className="relative h-48 shrink-0 overflow-hidden rounded-lg bg-mist-100"
          >
            <Skeleton className="absolute inset-0 rounded-lg" />
          </div>
        )}
        <div className="flex flex-col px-1 py-5">
          <Skeleton className="mt-1 h-10 w-[80%]" />
          <Skeleton className="mt-5 h-4 w-[80%]" />
          <Skeleton className="mt-2 h-4 w-[60%]" />
          <Skeleton className="mt-6 h-11 w-40 rounded-full" />
        </div>
      </div>

      <div
        data-slot="banner-skeleton-desktop"
        className={cn("relative hidden w-full overflow-hidden rounded-lg bg-mist-100 md:block", bannerVariants({ size: safeSize }))}
      >
        <Skeleton className="absolute inset-0 rounded-lg" />
        <div className="absolute inset-y-0 flex w-full flex-col justify-center px-6 py-6">
          <Skeleton className={cn(titleLine1, "bg-mist-200")} />
          <Skeleton className={cn(titleLine2, "mt-5 bg-mist-200")} />
          <Skeleton className={cn(titleLine3, "mt-2 bg-mist-200")} />
          <Skeleton className={cn(ctaButton, "mt-6 rounded-full bg-mist-200")} />
        </div>
      </div>
    </InertShell>
  )
}

const VIDEO_EXTENSIONS = /\.(mp4|webm|ogg|mov)(\?|$)/i

/**
 * Mídia de fundo: imagem, vídeo (1º quadro em canvas, entra em fade de
 * 500ms; sob reduced-motion não toca) e/ou cor sólida. Compartilhada por
 * Banner, MediaCard e Card3D.
 */
function BackgroundMedia({
  src,
  alt = "",
  poster,
  color,
  className,
  mediaClassName,
}: {
  src?: string
  alt?: string
  poster?: string
  /** Cor sólida (ex.: var(--color-jun)). */
  color?: string
  className?: string
  /** Classes da <img>/<video> (ex.: object-left, transições). */
  mediaClassName?: string
}) {
  const isVideo = src ? VIDEO_EXTENSIONS.test(src) : false
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [frameReady, setFrameReady] = React.useState(false)
  const [videoReady, setVideoReady] = React.useState(false)

  // 1º quadro no canvas, como pôster.
  const handleLoadedData = React.useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.drawImage(video, 0, 0)
      setFrameReady(true)
    }
  }, [])

  // Com buffer para tocar. Reduced-motion: fica no 1º quadro.
  const handleCanPlayThrough = React.useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setVideoReady(true)
    void videoRef.current?.play()
  }, [])

  return (
    <div aria-hidden={!src || isVideo ? true : undefined} className={cn("absolute inset-0", className)}>
      {color && <div aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: color }} />}
      {src && !isVideo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className={cn("size-full object-cover", mediaClassName)} />
      )}
      {src && isVideo && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={cn(
              "absolute inset-0 size-full object-cover transition-[opacity] duration-500 ease-suave motion-reduce:transition-none",
              mediaClassName,
              frameReady ? "[opacity:1]" : "[opacity:0]"
            )}
          />
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={handleLoadedData}
            onCanPlayThrough={handleCanPlayThrough}
            className={cn(
              "absolute inset-0 size-full object-cover transition-[opacity] duration-500 ease-suave motion-reduce:transition-none",
              mediaClassName,
              videoReady ? "[opacity:1]" : "[opacity:0]"
            )}
          />
        </>
      )}
    </div>
  )
}

/** Fundo do banner: imagem, vídeo ou `color`. */
function BannerImage({
  className,
  src,
  alt = "",
  poster,
  color,
  ...props
}: React.ComponentProps<"div"> & {
  src?: string
  alt?: string
  poster?: string
  color?: string
}) {
  return (
    <div data-slot="banner-image" className={cn("absolute inset-0", className)} {...props}>
      <BackgroundMedia src={src} alt={alt} poster={poster} color={color} mediaClassName="object-left" />
    </div>
  )
}
BannerImage.displayName = "banner-image"

/** Véu de papel que clareia da esquerda para a direita, para o texto ler sobre a imagem. */
function BannerOverlay({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="banner-overlay"
      aria-hidden="true"
      className={cn("absolute inset-0 bg-linear-to-r from-paper/90 via-paper/60 to-transparent", className)}
      {...props}
    />
  )
}
BannerOverlay.displayName = "banner-overlay"

/** Área de conteúdo: em fluxo no celular, sobreposta no desktop. */
function BannerContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const { size } = React.useContext(BannerContext)

  return (
    <div
      data-slot="banner-content"
      className={cn(
        "relative flex flex-col justify-center px-0 py-5 md:absolute md:inset-y-0 md:w-full md:px-6 md:py-6",
        size === "sm" && "md:pb-7",
        className
      )}
      {...props}
    >
      <div className="flex w-full flex-col justify-center gap-4">{children}</div>
    </div>
  )
}

/** Título do banner (Inter Tight 300, sem ponto final). */
function BannerTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      data-slot="banner-title"
      className={cn(
        "z-[1] max-w-full px-1 font-display text-leitura-titulo font-light text-balance text-ink sm:max-w-xl md:pl-1 md:pr-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * Quebra inteligente da descrição, ancorada no título irmão:
 * 1. se cabe em 1 linha mas é mais larga que o título, estreita até o
 *    título (aceita +1 linha; senão busca binária pelo melhor ajuste);
 * 2. tenta alargar até 20% para eliminar uma linha;
 * 3. busca binária pela menor largura que mantém o número de linhas
 *    (linhas equilibradas).
 * Roda em qualquer largura e idioma; reexecuta ao redimensionar.
 */
function useSmartWrap(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    el.style.maxWidth = ""

    const countLines = () => {
      const style = getComputedStyle(el)
      const lh = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5
      return { lineCount: Math.round(el.scrollHeight / lh), lineHeight: lh }
    }

    const measure = () => {
      el.style.maxWidth = ""
      const { lineCount: naturalLines } = countLines()
      const naturalWidth = el.offsetWidth

      // Largura real do texto do título (offsetWidth é a da caixa).
      const title = el.closest("[data-slot='banner-content']")?.querySelector<HTMLElement>("[data-slot='banner-title']")
      let titleWidth = 0
      if (title) {
        const range = document.createRange()
        range.selectNodeContents(title)
        const rects = Array.from(range.getClientRects())
        if (rects.length > 0) {
          titleWidth = Math.max(...rects.map((r) => r.width))
        }
      }

      if (naturalLines < 2 && titleWidth > 0 && naturalWidth > titleWidth * 1.15) {
        el.style.maxWidth = `${titleWidth}px`
        const { lineCount: wrappedLines } = countLines()
        if (wrappedLines <= naturalLines + 1) return

        let lo = titleWidth
        let hi = naturalWidth
        let best = naturalWidth
        while (lo <= hi) {
          const mid = Math.round((lo + hi) / 2)
          el.style.maxWidth = `${mid}px`
          if (countLines().lineCount <= naturalLines + 1) {
            best = mid
            hi = mid - 1
          } else {
            lo = mid + 1
          }
        }
        el.style.maxWidth = `${best}px`
        return
      }

      if (naturalLines < 2) return

      const maxGrow = Math.round(naturalWidth * 0.2)
      for (let grow = 4; grow <= maxGrow; grow += 4) {
        el.style.maxWidth = `${naturalWidth + grow}px`
        if (countLines().lineCount < naturalLines) return
      }
      el.style.maxWidth = ""

      const loBound = titleWidth > 0 && titleWidth >= naturalWidth * 0.4 ? titleWidth : Math.round(naturalWidth * 0.5)

      let lo = loBound
      let hi = naturalWidth
      let best = naturalWidth

      while (lo <= hi) {
        const mid = Math.round((lo + hi) / 2)
        el.style.maxWidth = `${mid}px`
        if (countLines().lineCount <= naturalLines) {
          best = mid
          hi = mid - 1
        } else {
          lo = mid + 1
        }
      }

      el.style.maxWidth = `${best}px`
    }

    requestAnimationFrame(measure)

    const observer = new ResizeObserver(() => {
      el.style.maxWidth = ""
      requestAnimationFrame(measure)
    })
    observer.observe(el.parentElement ?? el)

    return () => observer.disconnect()
  }, [ref])
}

/** Palavras curtas que não podem ficar sozinhas no fim da linha: o espaço depois delas vira inseparável. */
const SHORT_WORDS = /\s(ou|e|a|o|à|é|se|de|do|da|no|na|em|um|por|que|os|as|ao|às|dos|das|nos|nas|uns|com)\s/gi

function preventShortWordBreaks(node: React.ReactNode): React.ReactNode {
  if (typeof node === "string") {
    return node.replace(SHORT_WORDS, (_, word) => ` ${word} `)
  }
  if (Array.isArray(node)) {
    return node.map(preventShortWordBreaks)
  }
  return node
}

/** Descrição do banner: quebra inteligente, sem palavra órfã. Termina com ponto final. */
function BannerDescription({ className, children, ...props }: React.ComponentProps<"p">) {
  const descRef = React.useRef<HTMLParagraphElement>(null)
  useSmartWrap(descRef)

  return (
    <p
      ref={descRef}
      data-slot="banner-description"
      className={cn(
        "z-[1] max-w-full px-1 font-sans text-read text-pretty text-ink sm:max-w-[25.5rem] md:max-w-[23rem] md:pl-1 md:pr-0",
        className
      )}
      {...props}
    >
      {preventShortWordBreaks(children)}
    </p>
  )
}

/** Ações do banner (botões do Korú, 44px). */
function BannerActions({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="banner-actions" className={cn("z-[1] mt-1 flex flex-wrap items-center gap-2", className)} {...props}>
      {children}
    </div>
  )
}

export {
  BackgroundMedia,
  Banner,
  BannerActions,
  BannerContent,
  BannerDescription,
  BannerImage,
  BannerOverlay,
  BannerTitle,
  bannerVariants,
}
export type { BannerProps }
