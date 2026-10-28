import * as React from "react"
import { preload } from "react-dom"

/*
 * <Imagem> (PERF-03): o mesmo contrato usado de next/image (fill, sizes,
 * priority, unoptimized), mas renderizado no servidor como <img> puro.
 *
 * Importar next/image num Server Component registra o componente cliente
 * dele (image-component + get-img-props, ~5,4 KB gzip) no JS da primeira
 * carga de toda rota que o usa, mesmo quando nenhuma imagem é enviada.
 * Aqui o srcset sai pronto no HTML, apontando para o mesmo otimizador
 * (/_next/image, formatos e cache de next.config.mjs), sem JS no navegador.
 * `priority` vira fetchpriority=high + loading=eager + preload no <head>,
 * como no next/image.
 */

/** deviceSizes padrão do Next (next.config.mjs não muda esse valor). */
const LARGURAS = [640, 750, 828, 1080, 1200, 1920, 2048, 3840]
const QUALIDADE = 75

function semOtimizador(src: string): boolean {
  return src.startsWith("data:") || src.startsWith("blob:") || /\.svg($|\?)/i.test(src)
}

function urlOtimizada(src: string, largura: number): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${largura}&q=${QUALIDADE}`
}

type ImagemProps = Omit<React.ComponentProps<"img">, "src" | "width" | "height"> & {
  src: string
  alt: string
  fill?: boolean
  width?: number
  height?: number
  sizes?: string
  priority?: boolean
  unoptimized?: boolean
}

export function Imagem({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  unoptimized = false,
  style,
  ...resto
}: ImagemProps) {
  const otimizar = !unoptimized && !semOtimizador(src)
  const srcSet = otimizar ? LARGURAS.map((w) => `${urlOtimizada(src, w)} ${w}w`).join(", ") : undefined
  const tamanhos = otimizar ? (sizes ?? "100vw") : sizes
  const principal = otimizar ? urlOtimizada(src, LARGURAS[LARGURAS.length - 1]) : src

  if (priority) {
    preload(principal, {
      as: "image",
      fetchPriority: "high",
      ...(srcSet ? { imageSrcSet: srcSet, imageSizes: tamanhos } : {}),
    })
  }

  return (
    <img
      {...resto}
      src={principal}
      srcSet={srcSet}
      sizes={tamanhos}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={
        fill
          ? { position: "absolute", inset: 0, width: "100%", height: "100%", color: "transparent", ...style }
          : { color: "transparent", ...style }
      }
    />
  )
}
