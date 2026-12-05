"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLabels } from "@/lib/labels"

/*
 * Esqueleto em `surface`, nas proporções reais e sempre com canto; sem
 * spinner. O pulso para sob movimento reduzido (regra global de base.css).
 * Decorativo por padrão (aria-hidden); com `aria-label`, vira um status
 * próprio (role="status" + aria-busy), porque aria-label num <div> sem papel
 * não é lido. Para vários blocos, prefira um SkeletonContainer com o rótulo
 * e os blocos mudos dentro.
 */
function Skeleton({ className, "aria-label": ariaLabel, role, ...props }: React.ComponentProps<"div">) {
  const labelled = Boolean(ariaLabel)
  return (
    <div
      data-slot="skeleton"
      aria-hidden={labelled ? undefined : true}
      aria-label={ariaLabel}
      role={role ?? (labelled ? "status" : undefined)}
      aria-busy={labelled ? true : undefined}
      className={cn("animate-pulse rounded-control bg-surface", className)}
      {...props}
    />
  )
}

type SkeletonContainerProps = React.ComponentProps<"div"> & {
  /** Anúncio único para leitor de tela. Padrão: "Carregando" (labels). */
  loadingLabel?: string
}

/** Invólucro de um esqueleto de página ou lista: um anúncio só, blocos mudos dentro. */
function SkeletonContainer({ className, loadingLabel, "aria-label": ariaLabel, ...props }: SkeletonContainerProps) {
  const labels = useLabels()
  return (
    <div
      data-slot="skeleton-container"
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label={ariaLabel ?? loadingLabel ?? labels.loading}
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

type SkeletonLinesProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Largura CSS de cada linha ("100%" por padrão); um item por linha. */
  widths?: readonly string[]
}

/**
 * Linhas de texto na entrelinha real: `className` recebe as classes de
 * tamanho do texto que vai chegar (ex.: "font-display text-heading"); cada
 * linha mede 1lh, então a altura acompanha a entrelinha do token.
 */
function SkeletonLines({ widths = ["100%"], className, ...props }: SkeletonLinesProps) {
  return (
    <div aria-hidden="true" data-slot="skeleton-lines" className={cn("animate-pulse", className)} {...props}>
      {widths.map((width, i) => (
        <i key={i} style={width === "100%" ? undefined : { width }} />
      ))}
    </div>
  )
}

export { Skeleton, SkeletonContainer, SkeletonLines }
export type { SkeletonLinesProps }
