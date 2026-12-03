"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { BackgroundMedia } from "@/components/ui/banner"
import { cn } from "@/lib/utils"

/*
 * Cartão com inclinação 3D e mídia de fundo. Estrutura do
 * @overlens/legacy-components/core/card-3d (Card3D botão quadrado, Image,
 * Overlay, Content com `inverted`, Title, Description, Badge; o cartão
 * reage à posição do mouse como uma carta). Trocas para o Korú:
 * - raio 24px (lg), fundo areia (mist-100) e texto ink; com imagem ou vídeo
 *   o véu é de tinta (ink) e o texto vira papel; `tom` força "tinta" ou
 *   "papel" (use "papel" só em cores escuras da paleta, ex.: var(--color-nov);
 *   mar, mai e ago nunca atrás de texto);
 * - a detecção de fundo claro/escuro por hex e a cor do selo por matiz
 *   saíram (o selo é o Badge do Korú: papel com fio de tinta, legível em
 *   qualquer fundo);
 * - movimento forte controlado: a inclinação (máx. 6°) só existe com mouse
 *   (pointer: fine) e sem `prefers-reduced-motion`; a transição é de 150ms
 *   ease-out (≤ 500ms), a volta ao repouso também; no toque e sob
 *   reduced-motion o cartão fica parado e só ganha o `.press-grande`;
 * - saiu o gradiente animado; sem anel de foco do shadcn (contorno da camada
 *   base, A11Y-03).
 */

const TILT_MAX = 6 // graus

const Card3DContext = React.createContext({
  hasMedia: false,
  onDark: false,
})

/** Inclinação por posição do mouse; ignora toque e reduced-motion. */
function useTilt() {
  const ref = React.useRef<HTMLButtonElement>(null)
  const frameRef = React.useRef<number>(0)

  const handlePointerMove = React.useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const el = ref.current
    if (!el) return
    const { clientX, clientY } = e
    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect()
      const x = (clientX - rect.left) / rect.width // 0 a 1
      const y = (clientY - rect.top) / rect.height // 0 a 1
      const rotateY = (x - 0.5) * TILT_MAX * 2
      const rotateX = (0.5 - y) * TILT_MAX * 2
      el.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
    })
  }, [])

  const handlePointerLeave = React.useCallback(() => {
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(frameRef.current)
    el.style.transform = ""
  }, [])

  React.useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  return { ref, handlePointerMove, handlePointerLeave }
}

/**
 * Cartão de grade, só texto (sem botões de ação), com mídia de fundo (cor,
 * imagem ou vídeo) e inclinação 3D ao passar o mouse.
 */
function Card3D({
  className,
  children,
  type = "button",
  tom,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<"button"> & {
  /** Cor do texto. Padrão: papel com imagem/vídeo, tinta sem. */
  tom?: "tinta" | "papel"
}) {
  const { ref, handlePointerMove, handlePointerLeave } = useTilt()

  const imageChildren: React.ReactNode[] = []
  const contentChildren: React.ReactNode[] = []
  let hasMedia = false

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      const slot = (child.type as unknown as Record<string, unknown>)?.displayName
      if (slot === "card-3d-image" || slot === "card-3d-overlay") {
        const childProps = child.props as Record<string, unknown>
        if (childProps.src) hasMedia = true
        imageChildren.push(child)
        return
      }
    }
    contentChildren.push(child)
  })

  const onDark = tom ? tom === "papel" : hasMedia

  return (
    <Card3DContext value={{ hasMedia, onDark }}>
      <button
        ref={ref}
        type={type}
        data-slot="card-3d"
        className={cn(
          "press-grande relative aspect-square w-full cursor-pointer select-none overflow-hidden rounded-lg bg-mist-100 text-left font-sans",
          "will-change-transform motion-reduce:transition-none",
          className
        )}
        onPointerMove={(e) => {
          onPointerMove?.(e)
          handlePointerMove(e)
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          handlePointerLeave()
        }}
        {...props}
      >
        {imageChildren.length > 0 && <div className="absolute inset-0">{imageChildren}</div>}
        {contentChildren}
      </button>
    </Card3DContext>
  )
}

/** Mídia de fundo: imagem, vídeo ou cor sólida. */
function Card3DImage({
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
    <div data-slot="card-3d-image" className={cn("absolute inset-0", className)} {...props}>
      <BackgroundMedia src={src} alt={alt} poster={poster} color={color} />
    </div>
  )
}
Card3DImage.displayName = "card-3d-image"

/** Véu de tinta sobre a mídia, mais forte no topo, para o texto de papel ler. */
function Card3DOverlay({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-3d-overlay"
      aria-hidden="true"
      className={cn("absolute inset-0 bg-linear-to-b from-ink/90 via-ink/65 to-ink/30", className)}
      {...props}
    />
  )
}
Card3DOverlay.displayName = "card-3d-overlay"

/**
 * Conteúdo sobre o fundo: coluna com cabeçalho em cima e rodapé embaixo.
 * `inverted` troca a ordem (selos em cima, título embaixo).
 */
function Card3DContent({
  className,
  children,
  inverted = false,
  ...props
}: React.ComponentProps<"div"> & { inverted?: boolean }) {
  return (
    <div data-slot="card-3d-content" className="relative z-[1] h-full p-4 sm:p-6" {...props}>
      <div className={cn("relative z-[1] flex h-full justify-between", inverted ? "flex-col-reverse" : "flex-col", className)}>
        {children}
      </div>
    </div>
  )
}

/** Título do cartão (Inter Tight 300, sem ponto final). */
function Card3DTitle({ className, ...props }: React.ComponentProps<"h3">) {
  const { onDark } = React.useContext(Card3DContext)
  return (
    <h3
      data-slot="card-3d-title"
      className={cn("font-display text-obra font-light text-balance", onDark ? "text-paper" : "text-ink", className)}
      {...props}
    />
  )
}

/** Descrição do cartão. */
function Card3DDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { onDark } = React.useContext(Card3DContext)
  return (
    <p
      data-slot="card-3d-description"
      className={cn("mt-1 text-caption text-pretty sm:text-ui", onDark ? "text-paper" : "text-ink", className)}
      {...props}
    />
  )
}

/** Selo do cartão: papel com fio de tinta, legível sobre qualquer fundo. */
function Card3DBadge({ className, ...props }: Omit<React.ComponentProps<typeof Badge>, "variant">) {
  return <Badge variant="default" className={cn(className)} {...props} />
}

export { Card3D, Card3DBadge, Card3DContent, Card3DDescription, Card3DImage, Card3DOverlay, Card3DTitle }
