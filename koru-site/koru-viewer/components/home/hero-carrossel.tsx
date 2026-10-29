"use client"

/*
 * Carrossel do hero (HOME-01, pedido da autora de 2026-10-28): quatro slides (Mundo, Bíblia, Contos, Livro), frame Figma 55:150.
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
 * Com progresso salvo, abre no slide do Livro ("Continuar: [título]").
 * Seta desabilitada: fio tracejado (sinal de forma, além do cursor;
 * sem opacidade, IDV-03).
 */

import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react"

import type { ImagemObra, Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Imagem } from "@/components/ui/imagem"
import type { OfertaAudio } from "@/components/audio/audio-store"

import { Continuar } from "./continuar"
import { OuvirObra } from "./ouvir-obra"
import { useProgressos } from "./progresso"

export interface SlideHero {
  /** Chave do grafismo (slug do catálogo). */
  chave: string
  /** "01 · Mundo". */
  rotulo: string
  titulo: string
  descricao: string
  href: string
  /** Texto do botão primário ("Começar pelo Mundo", "Ler"). */
  cta: string
  /** Livro: a ação primária é o "Começar a ler / Continuar" com progresso, a partir desta obra. */
  continuar: Obra | null
  /** Faixa da obra; null quando não há áudio publicado. */
  oferta: OfertaAudio | null
  /** Sem rótulo, o slide não tem botão "Ouvir". */
  rotuloOuvir: string | null
  /** Imagem enviada pela autora (slot-inicio, só no 1º slide); sem ela, o grafismo. */
  imagem?: ImagemObra | null
}

/** Proporção do grafismo: empilhado no celular, metade do card no desktop (Figma 55:150). */
const PROPORCAO = { base: 1.8, lg: 1.2 }

/** Distância entre o começo de dois slides vizinhos (largura do card + vão). */
function passo(el: HTMLElement): number {
  const [a, b] = [el.children[0] as HTMLElement | undefined, el.children[1] as HTMLElement | undefined]
  return Math.max(1, a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth)
}

function reduzMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function HeroCarrossel({ slides }: { slides: readonly SlideHero[] }) {
  const trilho = React.useRef<HTMLDivElement>(null)
  const [ativo, setAtivo] = React.useState(0)
  const focarSlide = React.useRef(false)
  const total = slides.length

  // O slide da vez segue a rolagem (dedo, trackpad, setas, pontos).
  React.useEffect(() => {
    const el = trilho.current
    if (!el) return
    const medir = () => {
      const i = Math.round(el.scrollLeft / passo(el))
      setAtivo(Math.max(0, Math.min(total - 1, i)))
    }
    el.addEventListener("scroll", medir, { passive: true })
    return () => el.removeEventListener("scroll", medir)
  }, [total])

  // HOME-01: com leitura salva neste aparelho, a dobra abre no slide do Livro,
  // cuja ação vira "Continuar: [título]" (1 toque até o parágrafo). Só uma vez
  // e só se a leitora ainda não mexeu no carrossel.
  const progressos = useProgressos()
  const retomou = React.useRef(false)
  React.useEffect(() => {
    if (retomou.current || progressos.length === 0) return
    retomou.current = true
    const el = trilho.current
    const i = slides.findIndex((s) => s.continuar)
    if (!el || i <= 0 || el.scrollLeft > 1) return
    setAtivo(i)
    el.scrollTo({ left: i * passo(el), behavior: "auto" })
  }, [progressos, slides])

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
      el.scrollTo({ left: alvo * passo(el), behavior: reduzMovimento() ? "auto" : "smooth" })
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
      className="mt-8 w-full [container-type:inline-size] md:mt-10"
    >
      {/* Cada card é 3rem mais estreito que a coluna: o próximo espia à direita. */}
      <div
        ref={trilho}
        className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain after:block after:w-12 after:shrink-0 md:gap-6"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.chave}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${total}: ${slide.titulo}`}
            inert={i !== ativo}
            className="w-[calc(100cqw-3rem)] shrink-0 grow-0 snap-start snap-always text-left"
          >
            <Slide slide={slide} daVez={i === ativo} prioridade={i === 0} montarImagem={Math.abs(i - ativo) <= 1} />
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-start gap-3 md:mt-6">
        <p className="font-mono text-caption tabular-nums" aria-hidden="true">
          {String(ativo + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <ol className="-mx-2 flex items-center" aria-label="Escolher obra">
          {slides.map((slide, i) => (
            <li key={slide.chave}>
              <button
                type="button"
                onClick={() => ir(i)}
                aria-label={`${slide.titulo} (${i + 1} de ${total})`}
                aria-current={i === ativo ? "true" : undefined}
                className="group inline-flex size-11 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-2 rounded-full transition-[width,background-color] duration-150",
                    i === ativo ? "w-6 bg-ink" : "w-2 bg-mist-200 group-hover:bg-ink-soft"
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-2">
          <Seta direcao={-1} desabilitada={ativo === 0} onClick={() => ir(ativo - 1)} />
          <Seta direcao={1} desabilitada={ativo === total - 1} onClick={() => ir(ativo + 1)} />
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {`${atual.titulo}, ${ativo + 1} de ${total}`}
      </p>
    </div>
  )
}

/* PERF-01: só o slide da vez e os vizinhos carregam o grafismo; o espaço fica reservado nos demais.
 * IDV-04: só o slide da vez tem a pílula preta; os outros (inert, espiando à direita) usam a secundária. */
function Slide({
  slide,
  daVez,
  prioridade,
  montarImagem,
}: {
  slide: SlideHero
  daVez: boolean
  prioridade: boolean
  montarImagem: boolean
}) {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-md border border-mist-200 bg-paper lg:min-h-[485px] lg:flex-row">
      <div className="flex flex-col items-start justify-center p-6 md:p-10 lg:w-1/2 lg:p-12">
        <p className="font-sans text-caption">{slide.rotulo}</p>
        <h2 className="mt-3 text-balance font-serif text-title font-medium lg:text-title-lg">{slide.titulo}</h2>
        <p className="mt-4 max-w-[34ch] text-pretty font-serif text-obra">{slide.descricao}</p>
        <div className="mt-6 flex flex-wrap items-center justify-start gap-3 md:mt-7">
          {slide.continuar ? (
            <Continuar padrao={slide.continuar} secundario={!daVez} className="rounded-sm" />
          ) : (
            <Button asChild variant={daVez ? "primaria" : "secundaria"} className="rounded-sm">
              <Link href={slide.href} data-acao="ler">
                {slide.cta}
              </Link>
            </Button>
          )}
          {slide.rotuloOuvir && <OuvirObra oferta={slide.oferta} rotulo={slide.rotuloOuvir} />}
        </div>
      </div>
      <div
        data-slot="ilustracao"
        data-nome={prioridade ? "inicio" : undefined}
        aria-hidden={slide.imagem?.alt ? undefined : true}
        className="relative aspect-[1.8] w-full bg-mist-100 lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2"
      >
        {montarImagem && slide.imagem && (
          <Imagem
            src={slide.imagem.url}
            alt={slide.imagem.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            priority={prioridade}
          />
        )}
        {montarImagem && !slide.imagem && <GrafismoDoppler chave={slide.chave} proporcao={PROPORCAO} prioridade={prioridade} />}
      </div>
    </div>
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
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ink bg-paper text-ink",
        "transition-colors duration-150 ease-[ease] hover:bg-mist-100",
        "aria-disabled:cursor-default aria-disabled:border-dashed aria-disabled:hover:bg-paper"
      )}
    >
      {direcao === 1 ? <ArrowRightIcon aria-hidden="true" className="size-5" /> : <ArrowLeftIcon aria-hidden="true" className="size-5" />}
    </button>
  )
}
