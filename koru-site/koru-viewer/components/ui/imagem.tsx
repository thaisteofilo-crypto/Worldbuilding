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
 *
 * Espaço reservado (IDV-06, sem CLS): a imagem só reserva lugar com `fill`
 * dentro de um contêiner com tamanho/proporção (o caso de todo slot do
 * site) ou com `width` e `height` reais (o navegador tira a proporção dos
 * atributos). `width={0} height={0}` não reserva nada: a altura nasce 0 e
 * salta quando o arquivo chega.
 */

/** deviceSizes padrão do Next (next.config.mjs não muda esse valor). */
const LARGURAS = [640, 750, 828, 1080, 1200, 1920, 2048, 3840]
/** imageSizes padrão do Next: o otimizador também aceita estas larguras. */
const LARGURAS_PEQUENAS = [16, 32, 48, 64, 96, 128, 256, 384]
const TODAS = [...LARGURAS_PEQUENAS, ...LARGURAS]
const QUALIDADE = 75

function semOtimizador(src: string): boolean {
  return src.startsWith("data:") || src.startsWith("blob:") || /\.svg($|\?)/i.test(src)
}

function urlOtimizada(src: string, largura: number): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${largura}&q=${QUALIDADE}`
}

/** Menor largura aceita pelo otimizador que cobre `alvo` (a maior, se nenhuma cobrir). */
function larguraQueCobre(alvo: number): number {
  return TODAS.find((w) => w >= alvo) ?? TODAS[TODAS.length - 1]
}

/**
 * srcset como o do next/image: com `sizes` (ou `fill`), descritores `w` de
 * todas as deviceSizes; com largura fixa e sem `sizes`, só 1x e 2x dessa
 * largura (antes ia a lista inteira com sizes=100vw, e uma imagem de 320px
 * baixava o arquivo da largura da tela).
 */
function montarSrcSet(src: string, largura: number | undefined, sizes: string | undefined, fill: boolean) {
  if (!fill && !sizes && largura && largura > 0) {
    const x1 = larguraQueCobre(largura)
    const x2 = larguraQueCobre(largura * 2)
    return {
      srcSet: `${urlOtimizada(src, x1)} 1x, ${urlOtimizada(src, x2)} 2x`,
      tamanhos: undefined,
      principal: urlOtimizada(src, x2),
    }
  }
  return {
    srcSet: LARGURAS.map((w) => `${urlOtimizada(src, w)} ${w}w`).join(", "),
    tamanhos: sizes ?? "100vw",
    principal: urlOtimizada(src, LARGURAS[LARGURAS.length - 1]),
  }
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
  const { srcSet, tamanhos, principal } = otimizar
    ? montarSrcSet(src, width, sizes, fill)
    : { srcSet: undefined, tamanhos: sizes, principal: src }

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
