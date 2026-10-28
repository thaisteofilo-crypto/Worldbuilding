"use client"

/*
 * Carrossel do hero (HOME-01, pedido da autora de 2026-10-28): um slide por
 * obra, mesma tipografia do frame Figma 21:153.
 * Acessibilidade (padrão APG "carousel", sem rotação automática):
 * - região com aria-roledescription="carrossel", cada slide um grupo
 *   rotulado "N de T: título";
 * - setas ← → e pontos com rótulo; ← → do teclado com o foco dentro do
 *   carrossel trocam de slide (nunca na página inteira);
 * - só o slide da vez é focável (os outros ficam `inert`): o hero continua
 *   com 2 ações na ordem de tabulação (HOME-02: ≤ 25 focáveis na home);
 * - a troca é anunciada numa região polite; nada se move sozinho e, com
 *   prefers-reduced-motion, a rolagem é instantânea.
 * Scroll-snap nativo como em carrossel.tsx: no celular o dedo rola.
 */

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react"

import type { ImagemObra, Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CharacterDot } from "@/components/koru/character-dot"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import type { OfertaAudio } from "@/components/audio/audio-store"

import { Continuar } from "./continuar"
import { OuvirObra } from "./ouvir-obra"

export interface SlideHero {
  /** Slug do catálogo: chave do grafismo e da lista. */
  chave: string
  titulo: string
  /** Linha curta abaixo do título (epígrafe do conto, primeira frase do livro). */
  linha: string | null
  /** Forma da obra ("O Livro", "Conto de origem"...). */
  forma: string
  /** Cor da bolinha (token). */
  cor: string
  href: string
  /** Livro: a ação primária é o "Começar a ler / Continuar" com progresso, a partir desta obra. */
  continuar: Obra | null
  /** Faixa da obra; null quando não há áudio publicado. */
  oferta: OfertaAudio | null
  rotuloOuvir: string
  imagem: ImagemObra | null
}

/** Proporção do espaço de imagem do hero (Figma 21:153). */
const PROPORCAO = 1200 / 560

function reduzMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function HeroCarrossel({ slides }: { slides: readonly SlideHero[] }) {
  const trilho = React.useRef<HTMLUListElement>(null)
  const [ativo, setAtivo] = React.useState(0)
  const focarSlide = React.useRef(false)
  const total = slides.length

  // O slide da vez segue a rolagem (dedo, trackpad, setas, pontos).
  React.useEffect(() => {
    const el = trilho.current
    if (!el) return
    const medir = () => {
      const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
      setAtivo(Math.max(0, Math.min(total - 1, i)))
    }
    el.addEventListener("scroll", medir, { passive: true })
    return () => el.removeEventListener("scroll", medir)
  }, [total])

  // Teclado dentro do slide: o foco acompanha para o slide novo.
  React.useEffect(() => {
    if (!focarSlide.current) return
    focarSlide.current = false
    trilho.current?.children[ativo]?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus({ preventScroll: true })
  }, [ativo])

  const ir = React.useCallback(
    (i: number, focar = false) => {
      const el = trilho.current
      const alvo = Math.max(0, Math.min(total - 1, i))
      if (!el) return
      focarSlide.current = focar
      setAtivo(alvo)
      el.scrollTo({ left: alvo * el.clientWidth, behavior: reduzMovimento() ? "auto" : "smooth" })
    },
    [total]
  )

  function teclas(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    const proximo = ativo + (e.key === "ArrowRight" ? 1 : -1)
    if (proximo < 0 || proximo >= total) return
    e.preventDefault()
    const noSlide = Boolean((e.target as HTMLElement).closest("[data-slide]"))
    ir(proximo, noSlide)
  }

  if (total === 0) return null
  const atual = slides[ativo]

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label="Obras de Korú"
      onKeyDown={teclas}
      className="mt-5 w-full md:mt-7"
    >
      <ul
        ref={trilho}
        className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((slide, i) => (
          <li
            key={slide.chave}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${total}: ${slide.titulo}`}
            inert={i !== ativo}
            className="flex w-full shrink-0 grow-0 basis-full snap-start snap-always flex-col items-start text-left"
          >
            <Slide slide={slide} prioridade={i === 0} montarImagem={Math.abs(i - ativo) <= 1} />
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-start gap-1.5 md:mt-8 md:gap-2">
        <Seta direcao={-1} desabilitada={ativo === 0} onClick={() => ir(ativo - 1)} />
        <ol className="flex items-center justify-center" aria-label="Escolher obra">
          {slides.map((slide, i) => (
            <li key={slide.chave}>
              <button
                type="button"
                onClick={() => ir(i)}
                aria-label={`${slide.titulo} (${i + 1} de ${total})`}
                aria-current={i === ativo ? "true" : undefined}
                className="group inline-flex h-6 w-[22px] items-center justify-center rounded-full md:w-6"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block size-2 rounded-full border border-ink transition-colors duration-150",
                    i === ativo ? "bg-ink" : "bg-paper group-hover:bg-mist-200"
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
        <Seta direcao={1} desabilitada={ativo === total - 1} onClick={() => ir(ativo + 1)} />
      </div>

      <p aria-live="polite" className="sr-only">
        {`${atual.titulo}, ${ativo + 1} de ${total}`}
      </p>
    </div>
  )
}

/* PERF-01: só o slide da vez e os vizinhos carregam imagem; o espaço (aspect-ratio) fica reservado nos demais. */
function Slide({ slide, prioridade, montarImagem }: { slide: SlideHero; prioridade: boolean; montarImagem: boolean }) {
  return (
    <>
      <p className="flex items-center justify-start gap-1.5 text-caption uppercase">
        <CharacterDot label={slide.forma} cor={slide.cor} decorativa />
        <span>{slide.forma}</span>
      </p>
      <h2 className="mt-3 max-w-[760px] text-balance font-serif text-[1.75rem] font-medium leading-[1.05] md:text-title">
        {slide.titulo}
      </h2>
      {slide.linha && (
        <p className="mt-3 max-w-[40ch] text-balance font-serif text-obra">{slide.linha}</p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-start gap-4 md:mt-7">
        {/* Figma (Botão Primário 21:16): bloco ink, raio 6, h48. */}
        {slide.continuar ? (
          <Continuar padrao={slide.continuar} className="rounded-sm" />
        ) : (
          <Button asChild className="rounded-sm">
            <Link href={slide.href} data-acao="ler">
              Ler
              <span className="sr-only"> {slide.titulo}</span>
            </Link>
          </Button>
        )}
        <OuvirObra oferta={slide.oferta} rotulo={slide.rotuloOuvir} />
      </div>
      <div
        data-slot="ilustracao"
        className="relative mt-12 w-full max-w-[1200px] overflow-hidden rounded-md bg-mist-100 md:mt-16"
        style={{ aspectRatio: String(PROPORCAO) }}
        aria-hidden={slide.imagem?.alt ? undefined : true}
      >
        {!montarImagem ? null : slide.imagem ? (
          <Image
            src={slide.imagem.url}
            alt={slide.imagem.alt}
            fill
            sizes="(min-width: 1240px) 1200px, calc(100vw - 36px)"
            className="object-cover"
            priority={prioridade}
          />
        ) : (
          <GrafismoDoppler chave={slide.chave} proporcao={PROPORCAO} prioridade={prioridade} />
        )}
      </div>
    </>
  )
}

function Seta({ direcao, desabilitada, onClick }: { direcao: 1 | -1; desabilitada: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={desabilitada ? undefined : onClick}
      aria-disabled={desabilitada || undefined}
      aria-label={direcao === 1 ? "Próxima obra" : "Obra anterior"}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-ink bg-mist-100 text-ink",
        "transition-colors duration-150 ease-[ease] hover:bg-mist-200",
        "aria-disabled:cursor-default aria-disabled:border-dashed aria-disabled:bg-paper aria-disabled:hover:bg-paper"
      )}
    >
      {direcao === 1 ? <ArrowRightIcon aria-hidden="true" className="size-5" /> : <ArrowLeftIcon aria-hidden="true" className="size-5" />}
    </button>
  )
}
