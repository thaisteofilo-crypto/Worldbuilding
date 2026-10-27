"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Ilustração-assinatura em traço (05 §11, IDV-06). Carrega
 * `public/ilustracoes/<nome>.svg` (produzidos pela P1). Enquanto o arquivo
 * não existe (ou falha), mostra um fallback neutro: quadro sage com fio
 * preto, sem desenho — nunca um espaço vazio.
 * Sob prefers-reduced-motion o SVG é carregado como <img>, que congela
 * qualquer animação interna (quadro estático, A11Y-08).
 * No máximo uma ilustração por tela.
 */

export type NomeIlustracao =
  | "inicio"
  | "livro"
  | "contos"
  | "mundo"
  | "vazio"
  | "nao-encontrado"
  | "manutencao"
  | "entrar"

export interface IlustracaoProps {
  nome: NomeIlustracao
  /** Texto alternativo; vazio ("") quando a ilustração é decorativa. */
  alt: string
  /** Proporção largura/altura (padrão 2.66, como no original). */
  proporcao?: number
  /** Carregar com prioridade (hero acima da dobra). */
  prioridade?: boolean
  className?: string
}

export function Ilustracao({ nome, alt, proporcao = 2.66, prioridade = false, className }: IlustracaoProps) {
  const [falhou, setFalhou] = React.useState(false)
  const imgRef = React.useRef<HTMLImageElement>(null)
  const src = `/ilustracoes/${nome}.svg`

  // O erro pode acontecer antes da hidratação (onError não dispara): confere.
  React.useEffect(() => {
    const img = imgRef.current
    if (!img || !img.complete || img.naturalWidth > 0) return
    // SVG sem dimensões também pode ter naturalWidth 0: confirma pela rede.
    let ativo = true
    fetch(src, { method: "HEAD" })
      .then((r) => {
        if (ativo && !r.ok) setFalhou(true)
      })
      .catch(() => {
        if (ativo) setFalhou(true)
      })
    return () => {
      ativo = false
    }
  }, [src])

  return (
    <div
      data-slot="ilustracao"
      data-nome={nome}
      className={cn("relative mx-auto w-full max-w-[868px]", className)}
      style={{ aspectRatio: String(proporcao) }}
    >
      {falhou ? (
        <div
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className="absolute inset-0 rounded-md border border-ink bg-mist-100"
        />
      ) : (
        // SVG estático servido de public/: <img> congela animações internas
        // e não passa pelo otimizador de imagens.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className="absolute inset-0 size-full object-contain"
          loading={prioridade ? "eager" : "lazy"}
          fetchPriority={prioridade ? "high" : undefined}
          decoding="async"
          onError={() => setFalhou(true)}
        />
      )}
    </div>
  )
}
