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
 * Com progresso salvo, abre no slide do Livro ("Continuar: [título]"); sem
 * progresso mas com o Mundo já visto (koru:mundo:visto, UX-01), também abre
 * no Livro ("Começar a ler"), e "Começar pelo Mundo" deixa de ser a primária.
 * UX-01 (rodada 3): a decisão de abrir no Livro acontece antes da 1ª pintura.
 * Um script inline no fim do carrossel lê o localStorage (Mundo visto ou
 * progresso >= 3%), posiciona a rolagem no slide do Livro e marca o ponto
 * certo; a hidratação só confirma (sem salto, sem "Começar pelo Mundo"
 * piscando como primária). Na navegação no cliente, o mesmo vale num
 * useLayoutEffect (antes da pintura).
 * Setas (IDV-04): a secundária sage do sistema (mist-100 + fio ink, hover
 * mist-200), igual às setas das seções; desabilitada = fio tracejado, sem
 * opacidade (IDV-03), como em button.tsx.
 * Pontos (A11Y-02): o inativo é ink a 60% (>= 3:1 sobre o papel), nunca
 * mist-200; o ativo é ink e cresce por `scale-x` (a forma também diferencia).
 * Movimento (MOV-01, MOV-03, IDV-07): ponto em 200ms, escala em --ease-out e cor em --ease-suave; setas com
 * `.press`; rolagem suave só sem reduce.
 * Parcimônia (UX-01): sem contador "01 / 04" nem número nos rótulos; os
 * pontos já dizem onde se está.
 */

import * as React from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { OfertaAudio } from "@/components/audio/audio-store"

import { Continuar } from "./continuar"
import { AudioEmBreve } from "./audio-em-breve"
import { useProgressos } from "./progresso"
import { CHAVE_VISTO } from "@/components/mundo/chaves"

const CHAVE_PROGRESSO = "koru:leitura:v1"

/** Abre no Livro? Mundo visto ou progresso salvo (>= 3%) neste aparelho. Mesma regra do script inline. */
function abreNoLivro(): boolean {
  try {
    const l = window.localStorage
    if (l.getItem(CHAVE_VISTO) !== null) return true
    const mapa = JSON.parse(l.getItem(CHAVE_PROGRESSO) ?? "null") as Record<string, { pct?: unknown } | null> | null
    if (!mapa || typeof mapa !== "object") return false
    return Object.values(mapa).some((p) => {
      let pct = Number(p?.pct)
      if (pct > 1) pct /= 100
      return pct >= 0.03
    })
  } catch {
    return false
  }
}

/* Roda durante o parse do HTML, no fim do carrossel: troca o ponto, as
 * setas, o `inert` dos slides e as classes das duas ações (a pílula preta
 * passa do Mundo para o Livro), esconde o "Ir direto ao Livro" (redundante
 * com o Livro já na tela) e rola até o slide marcado com data-continuar,
 * antes da 1ª pintura. Até a hidratação o Livro já é clicável e o único
 * preto da dobra; a hidratação só confirma (rodada 4).
 * Com a home em streaming (loading.tsx), o HTML chega escondido e só depois
 * entra na página: enquanto o trilho não tem largura, tenta de novo a cada
 * quadro (rAF roda antes da pintura). Desiste se a leitora já rolou. */
const SCRIPT_ABRIR_NO_LIVRO = `(function(){try{var s=document.currentScript,r=s&&s.parentElement,t=r&&r.querySelector("[data-trilho]");if(!t)return;var l=window.localStorage,ok=l.getItem(${JSON.stringify(CHAVE_VISTO)})!==null;if(!ok){var m=JSON.parse(l.getItem(${JSON.stringify(CHAVE_PROGRESSO)})||"null");if(m&&typeof m==="object")for(var k in m){var p=Number(m[k]&&m[k].pct);if(p>1)p/=100;if(p>=0.03){ok=true;break}}}if(!ok)return;var c=t.children,i=-1;for(var j=0;j<c.length;j++)if(c[j].hasAttribute("data-continuar")){i=j;break}if(i<=0)return;c[0].setAttribute("inert","");c[i].removeAttribute("inert");var q="[data-acao=ler],[data-acao=continuar]",x=c[0].querySelector(q),y=c[i].querySelector(q);if(x&&y){var z=x.className;x.className=y.className;y.className=z}var h=document.querySelector("[data-acao='ir-ao-livro']");h&&(h.hidden=true);var d=r.querySelectorAll("[data-ponto]");if(d[i]){d[0].setAttribute("data-ativo","false");d[i].setAttribute("data-ativo","true")}var a=r.querySelector("[data-seta='-1']"),b=r.querySelector("[data-seta='1']");a&&a.removeAttribute("aria-disabled");b&&i===c.length-1&&b.setAttribute("aria-disabled","true");var n=0;(function rolar(){if(t.scrollLeft>1)return;if(!t.clientWidth){if(n++<300)requestAnimationFrame(rolar);return}t.scrollLeft=c[i].offsetLeft-c[0].offsetLeft})()}catch(e){}})()`

const semInscricao = () => () => {}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

// PERF-03: a store do áudio só baixa quando há faixa publicada. Com SSR, o
// botão vem no HTML quando há áudio (sem salto).
const OuvirObra = dynamic(() => import("./ouvir-obra").then((m) => m.OuvirObra))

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
  /**
   * Imagem da autora (slot-inicio, só no 1º slide) ou o grafismo, montada no
   * servidor (hero.tsx): Imagem e grafismo ficam fora do JS do cliente (PERF-03).
   */
  ilustracao: React.ReactNode
  /** A ilustração tem texto alternativo (imagem da autora com alt). */
  ilustracaoDescrita: boolean
}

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

  // O slide da vez segue a rolagem (dedo, trackpad, setas, pontos). Mede já
  // na montagem: o script inline pode ter rolado o trilho antes da hidratação.
  useIsoLayoutEffect(() => {
    const el = trilho.current
    if (!el) return
    const medir = () => {
      const i = Math.round(el.scrollLeft / passo(el))
      setAtivo(Math.max(0, Math.min(total - 1, i)))
    }
    if (el.scrollLeft > 1) medir()
    el.addEventListener("scroll", medir, { passive: true })
    return () => el.removeEventListener("scroll", medir)
  }, [total])

  // HOME-01: com leitura salva neste aparelho, a dobra abre no slide do Livro,
  // cuja ação vira "Continuar: [título]" (1 toque até o parágrafo). UX-01: quem
  // já viu o Mundo também abre no Livro. Só uma vez e só se a leitora ainda
  // não mexeu no carrossel. Com HTML do servidor o script inline já rolou;
  // na navegação no cliente, o layout effect posiciona antes da pintura.
  const progressos = useProgressos()
  const retomou = React.useRef(false)
  // O script inline só existe no HTML do servidor e na hidratação; em render
  // só de cliente (navegação, Storybook) quem posiciona é o layout effect.
  const comScript = React.useSyncExternalStore(semInscricao, () => false, () => true)
  useIsoLayoutEffect(() => {
    if (retomou.current || (progressos.length === 0 && !abreNoLivro())) return
    retomou.current = true
    const el = trilho.current
    const i = slides.findIndex((s) => s.continuar)
    if (!el || i <= 0) return
    if (el.scrollLeft > 1 && Math.round(el.scrollLeft / passo(el)) !== i) return
    setAtivo(i)
    // Parcimônia: com o Livro na tela, o atalho "Ir direto ao Livro" sobra.
    const atalho = document.querySelector<HTMLElement>("[data-acao='ir-ao-livro']")
    if (atalho) atalho.hidden = true
    if (el.scrollLeft <= 1) el.scrollTo({ left: i * passo(el), behavior: "auto" })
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
      className="mt-6 w-full [container-type:inline-size] md:mt-8 [@media(max-height:600px)]:mt-3"
    >
      {/* Cada card é 3rem mais estreito que a coluna: o próximo espia à direita. */}
      <div
        ref={trilho}
        data-trilho=""
        className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain after:block after:w-12 after:shrink-0 md:gap-6"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.chave}
            data-slide
            data-continuar={slide.continuar ? "" : undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${total}: ${slide.titulo}`}
            inert={i !== ativo}
            suppressHydrationWarning
            className="w-[calc(100cqw-3rem)] shrink-0 grow-0 snap-start snap-always text-left"
          >
            <Slide slide={slide} daVez={i === ativo} prioridade={i === 0} montarImagem={Math.abs(i - ativo) <= 1} />
          </div>
        ))}
      </div>

      {/* MOB-01: com texto a 200% os alvos (rem) dobram; a linha quebra em vez de estourar. */}
      <div className="mt-5 flex flex-wrap items-center justify-start gap-3 md:mt-6">
        <ol className="-mx-2 flex flex-wrap items-center" aria-label="Escolher obra">
          {slides.map((slide, i) => (
            <li key={slide.chave}>
              {/* UI-02, exceção comentada: o ponto de paginação não é pílula nem
                  círculo com fio (nenhuma das 3 variantes); é um alvo de 44px
                  transparente com a marca de 8px dentro. */}
              <button
                type="button"
                onClick={() => ir(i)}
                aria-label={slide.titulo}
                aria-current={i === ativo ? "true" : undefined}
                className="press group inline-flex size-11 items-center justify-center rounded-full"
              >
                {/* 8px que viram 24px por scale-x: só transform, sem mexer no layout.
                    O estado vem de data-ativo (o script inline troca antes da hidratação). */}
                <span
                  aria-hidden="true"
                  data-ponto=""
                  data-ativo={i === ativo ? "true" : "false"}
                  suppressHydrationWarning
                  className={cn(
                    "block size-2 rounded-full bg-ink/60 transition-[scale,background-color] duration-200 [transition-timing-function:var(--ease-out),var(--ease-suave)] group-hover:bg-ink",
                    "data-[ativo=true]:scale-x-300 data-[ativo=true]:bg-ink"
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
      {comScript && <script dangerouslySetInnerHTML={{ __html: SCRIPT_ABRIR_NO_LIVRO }} />}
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
    <div className="relative flex flex-col overflow-hidden rounded-md border border-mist-200 bg-paper @[59.5rem]:min-h-[485px] @[59.5rem]:flex-row">
      <div className="flex flex-col items-start justify-center p-6 @[45.5rem]:p-10 @[59.5rem]:w-1/2 @[59.5rem]:p-12 [@media(max-height:600px)]:p-5">
        <p className="font-sans text-caption">{slide.rotulo}</p>
        <h2 className="mt-3 text-balance break-words font-display text-leitura-titulo font-light hyphens-auto [@media(max-height:600px)]:mt-1">{slide.titulo}</h2>
        <p className="mt-4 max-w-[34ch] text-pretty font-serif text-obra [@media(max-height:600px)]:mt-2">{slide.descricao}</p>
        <div className="mt-6 flex flex-wrap items-center justify-start gap-3 @[45.5rem]:mt-7 [@media(max-height:600px)]:mt-4">
          {slide.continuar ? (
            <Continuar padrao={slide.continuar} secundario={!daVez} />
          ) : (
            // MOB-01: a pílula quebra em 2 linhas com texto a 200% (sem estourar o card).
            <Button
              asChild
              variant={daVez ? "primaria" : "secundaria"}
              className="h-auto min-h-12 max-w-full whitespace-normal py-3 text-center leading-[1.2]"
            >
              <Link href={slide.href} data-acao="ler" suppressHydrationWarning>
                {slide.cta}
              </Link>
            </Button>
          )}
          {slide.rotuloOuvir &&
            (slide.oferta ? <OuvirObra oferta={slide.oferta} rotulo={slide.rotuloOuvir} /> : <AudioEmBreve />)}
        </div>
      </div>
      <div
        data-slot="ilustracao"
        data-nome={prioridade ? "inicio" : undefined}
        aria-hidden={slide.ilustracaoDescrita ? undefined : true}
        className="relative aspect-[1.8] w-full bg-mist-100 @[59.5rem]:absolute @[59.5rem]:inset-y-0 @[59.5rem]:right-0 @[59.5rem]:aspect-auto @[59.5rem]:w-1/2"
      >
        {montarImagem && slide.ilustracao}
      </div>
    </div>
  )
}

function Seta({ direcao, desabilitada, onClick }: { direcao: 1 | -1; desabilitada: boolean; onClick: () => void }) {
  // UI-02: a secundária do sistema em círculo (size="icone"). Desabilitada por
  // aria-disabled (segue focável): o fio tracejado é o mesmo do :disabled.
  return (
    <Button
      variant="secundaria"
      size="icone"
      onClick={desabilitada ? undefined : onClick}
      aria-disabled={desabilitada || undefined}
      aria-label={direcao === 1 ? "Próxima obra" : "Obra anterior"}
      data-seta={direcao}
      suppressHydrationWarning
      className="aria-disabled:cursor-default aria-disabled:border-dashed aria-disabled:hover:bg-mist-100"
    >
      {direcao === 1 ? <ArrowRightIcon aria-hidden="true" className="size-5" /> : <ArrowLeftIcon aria-hidden="true" className="size-5" />}
    </Button>
  )
}
