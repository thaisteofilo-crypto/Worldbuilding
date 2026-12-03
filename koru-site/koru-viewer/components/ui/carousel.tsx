"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"

import { buttonVariants } from "@/components/ui/button"
import { Heading, HeadingDescription, HeadingTitle } from "@/components/ui/heading"
import { cn } from "@/lib/utils"

/*
 * Carrossel sobre Embla. Estrutura do @overlens/legacy-components/core/carousel
 * (Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext,
 * CarouselDots, useCarousel; título e subtítulo opcionais; teclas ← →;
 * setas ancoradas no viewport por portal; role="region" +
 * aria-roledescription). Trocas para o Korú:
 * - setas: botão em círculo de 44px (buttonVariants "secundaria"/"icone",
 *   fio de tinta, areia, shadow-pill), sempre visíveis; sem possibilidade de
 *   rolar, ficam desabilitadas com fio tracejado (IDV-03), não somem;
 * - pontos: alvo de 44px com o ponto de 8px dentro; o atual em tinta cheia
 *   e maior, os outros em tinta a 60% (sem opacity de estado desabilitado);
 * - título no Heading do Korú (Inter Tight 300);
 * - textos de acessibilidade em pt-BR;
 * - movimento só de cor e escala em 150ms ease-out; a rolagem é do Embla.
 */

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselOrientation = "horizontal" | "vertical"

type CarouselContextValue = {
  emblaRef: ReturnType<typeof useEmblaCarousel>[0]
  viewportWrapperRef: React.RefCallback<HTMLDivElement>
  viewportWrapper: HTMLDivElement | null
  api: CarouselApi
  opts: CarouselOptions
  orientation: CarouselOrientation
  canScrollPrev: boolean
  canScrollNext: boolean
  scrollPrev: () => void
  scrollNext: () => void
  selectedIndex: number
  scrollSnaps: number[]
  scrollTo: (index: number) => void
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

function useCarousel() {
  const ctx = React.useContext(CarouselContext)
  if (!ctx) throw new Error("useCarousel deve ser usado dentro de <Carousel>")
  return ctx
}

type CarouselProps = React.ComponentProps<"div"> & {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: CarouselOrientation
  setApi?: (api: CarouselApi) => void
  title?: string
  subtitle?: string
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  title,
  subtitle,
  className,
  children,
  ...props
}: CarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      skipSnaps: true,
      dragFree: true,
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )

  const [viewportWrapper, setViewportWrapper] = React.useState<HTMLDivElement | null>(null)
  const viewportWrapperRef = React.useCallback((node: HTMLDivElement | null) => {
    setViewportWrapper(node)
  }, [])

  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([])

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return
    setSelectedIndex(api.selectedScrollSnap())
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = React.useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = React.useCallback(() => emblaApi?.scrollNext(), [emblaApi])
  const scrollTo = React.useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi])

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        scrollPrev()
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!emblaApi) return
    onSelect(emblaApi)
    setScrollSnaps(emblaApi.scrollSnapList())
    emblaApi.on("reInit", onSelect)
    emblaApi.on("select", onSelect)
    return () => {
      emblaApi.off("reInit", onSelect)
      emblaApi.off("select", onSelect)
    }
  }, [emblaApi, onSelect])

  React.useEffect(() => {
    if (setApi && emblaApi) setApi(emblaApi)
  }, [emblaApi, setApi])

  return (
    <CarouselContext
      value={{
        emblaRef,
        viewportWrapperRef,
        viewportWrapper,
        api: emblaApi,
        opts,
        orientation,
        canScrollPrev,
        canScrollNext,
        scrollPrev,
        scrollNext,
        selectedIndex,
        scrollSnaps,
        scrollTo,
      }}
    >
      <div
        data-slot="carousel"
        role="region"
        aria-roledescription="carrossel"
        onKeyDownCapture={handleKeyDown}
        className={cn("group/carousel relative min-w-0", className)}
        {...props}
      >
        {title ? (
          <Heading className="px-4 md:px-0 md:pl-2">
            <HeadingTitle>{title}</HeadingTitle>
            {subtitle ? <HeadingDescription>{subtitle}</HeadingDescription> : null}
          </Heading>
        ) : null}
        {children}
      </div>
    </CarouselContext>
  )
}

/** Trilho dos slides (viewport do Embla). */
function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { emblaRef, viewportWrapperRef, orientation } = useCarousel()

  return (
    <div
      ref={viewportWrapperRef}
      data-slot="carousel-viewport-wrapper"
      className={cn("relative", orientation === "horizontal" ? "overflow-hidden" : "overflow-visible")}
    >
      <div
        ref={emblaRef}
        data-slot="carousel-viewport"
        className={cn("-m-[3px] overflow-hidden p-[3px]", orientation === "vertical" && className)}
      >
        <div
          data-slot="carousel-content"
          className={cn(
            "flex",
            orientation === "horizontal"
              ? "pinch-zoom -ml-2 touch-pan-y max-md:[&>:first-child]:ml-2 max-md:[&>:last-child]:mr-2 md:[&>:last-child]:mr-3"
              : "pinch-zoom -mt-2 flex-col touch-pan-x",
            orientation === "horizontal" && className
          )}
          {...props}
        />
      </div>
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation } = useCarousel()

  return (
    <div
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      className={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "pl-2" : "pt-2", className)}
      {...props}
    />
  )
}

const SETA = "absolute z-10 shadow-pill"

/** Seta para trás: círculo de 44px ancorado no viewport. */
function CarouselPrevious({ className, ...props }: React.ComponentProps<"button">) {
  const { orientation, canScrollPrev, scrollPrev, viewportWrapper } = useCarousel()

  if (!viewportWrapper) return null

  return createPortal(
    <button
      type="button"
      data-slot="carousel-previous"
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      className={cn(
        buttonVariants({ variant: "secundaria", size: "icone" }),
        SETA,
        orientation === "horizontal" ? "left-2 top-1/2 -translate-y-1/2" : "left-1/2 top-2 -translate-x-1/2",
        className
      )}
      {...props}
    >
      <CaretLeftIcon aria-hidden="true" className={cn("size-5", orientation === "vertical" && "rotate-90")} />
      <span className="sr-only">Slide anterior</span>
    </button>,
    viewportWrapper
  )
}

/** Seta para frente: círculo de 44px ancorado no viewport. */
function CarouselNext({ className, ...props }: React.ComponentProps<"button">) {
  const { orientation, canScrollNext, scrollNext, viewportWrapper } = useCarousel()

  if (!viewportWrapper) return null

  return createPortal(
    <button
      type="button"
      data-slot="carousel-next"
      disabled={!canScrollNext}
      onClick={scrollNext}
      className={cn(
        buttonVariants({ variant: "secundaria", size: "icone" }),
        SETA,
        orientation === "horizontal" ? "right-2 top-1/2 -translate-y-1/2" : "bottom-2 left-1/2 -translate-x-1/2",
        className
      )}
      {...props}
    >
      <CaretRightIcon aria-hidden="true" className={cn("size-5", orientation === "vertical" && "rotate-90")} />
      <span className="sr-only">Próximo slide</span>
    </button>,
    viewportWrapper
  )
}

/** Pontos de navegação: alvo de 44px, ponto de 8px. */
function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const { scrollSnaps, selectedIndex, scrollTo } = useCarousel()

  if (scrollSnaps.length <= 1) return null

  return (
    <div
      data-slot="carousel-dots"
      role="tablist"
      aria-label="Slides"
      className={cn("flex items-center justify-center", className)}
      {...props}
    >
      {scrollSnaps.map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === selectedIndex}
          aria-label={`Ir para o slide ${i + 1}`}
          onClick={() => scrollTo(i)}
          className="group/dot press flex size-11 items-center justify-center rounded-full"
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full transition-[background-color,scale] duration-fast ease-out motion-reduce:transition-none",
              i === selectedIndex ? "scale-125 bg-ink" : "bg-ink/60 group-hover/dot:bg-ink"
            )}
          />
        </button>
      ))}
    </div>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
  type CarouselApi,
  type CarouselOptions,
  type CarouselPlugin,
}
