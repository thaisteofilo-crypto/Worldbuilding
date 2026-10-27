import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Capa granulada determinística (05 §10, IDV-05). SVG puro, sem imagem:
 * faixas horizontais alternando as cores A e B (quantidade pelo hash do
 * slug), elipse central desfocada com as faixas invertidas, véu claro vindo
 * de cima (a luz desce do teto do Akwu, nunca sobe do chão) e grão fino.
 * O mesmo slug gera sempre a mesma capa. Server Component; também roda em
 * `next/og` (P7), por isso não usa hooks.
 *
 * Convenção: `a` é a cor mais clara e fica na faixa de cima.
 * Variante "dissolucao" (Amara): círculo mais desfocado e contraste menor,
 * ecoando o círculo azul-frio no Bomi Veh.
 */

export function hashSlug(s: string): number {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rng(seed: number) {
  return () => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0
    return seed / 2 ** 32
  }
}

/** Parâmetros geométricos da capa (exportado para os testes de determinismo). */
export function geometriaCapa(slug: string, variante: "padrao" | "dissolucao" = "padrao") {
  const r = rng(hashSlug(slug))
  const W = 200
  const H = 300
  const n = [5, 6, 7, 9][Math.floor(r() * 4)]
  const cx = W * (0.35 + r() * 0.3)
  const cy = H * (0.4 + r() * 0.2)
  let rx = W * (0.25 + r() * 0.15)
  let ry = H * (0.25 + r() * 0.15)
  let blur = 10 + r() * 14
  if (variante === "dissolucao") {
    const raio = Math.min(rx, ry * (W / H) * 1.5)
    rx = raio
    ry = raio
    blur *= 1.6
  }
  return { W, H, n, cx, cy, rx, ry, blur }
}

export interface CapaGranuladaProps {
  slug: string
  /** Cor A (clara, topo): token `var(--color-*)`. */
  a: string
  /** Cor B: token `var(--color-*)`. */
  b: string
  variante?: "padrao" | "dissolucao"
  /** Texto alternativo quando a capa é informativa; sem ele, é decorativa. */
  alt?: string
  className?: string
}

export function CapaGranulada({ slug, a, b, variante = "padrao", alt, className }: CapaGranuladaProps) {
  const { W, H, n, cx, cy, rx, ry, blur } = geometriaCapa(slug, variante)
  const band = H / n
  const id = `c${hashSlug(slug).toString(36)}${variante === "dissolucao" ? "d" : ""}`
  const seed = hashSlug(slug) % 997

  const faixas = (x: string, y: string) =>
    Array.from({ length: n }, (_, i) => (
      <rect key={i} x="0" y={i * band} width={W} height={band + 0.5} fill={i % 2 ? y : x} />
    ))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-0 size-full", className)}
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      focusable="false"
    >
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <mask id={`${id}m`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="white" filter={`url(#${id}b)`} />
        </mask>
        <filter id={`${id}g`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.18" />
          </feComponentTransfer>
        </filter>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity=".22" />
          <stop offset=".6" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      {faixas(a, b)}
      <g mask={`url(#${id}m)`} opacity={variante === "dissolucao" ? 0.7 : 1}>
        {faixas(b, a)}
      </g>
      {/* luz do teto do Akwu: véu claro de cima para baixo */}
      <rect width={W} height={H} fill={`url(#${id}l)`} />
      <rect width={W} height={H} filter={`url(#${id}g)`} style={{ mixBlendMode: "multiply" }} />
    </svg>
  )
}
