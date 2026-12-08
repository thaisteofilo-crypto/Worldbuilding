"use client"

/*
 * Trilho do carrossel "Comece por aqui" (05 §9.7, HOME-02).
 * Scroll-snap nativo: sem biblioteca, sem clones, sem loop, sem autoplay.
 * - mobile: 1 card e a espiada do próximo; sem setas (o dedo rola);
 * - ≥ 992px: os 4 cards cabem lado a lado; as setas ← → só aparecem se o
 *   trilho de fato rolar (mais obras do que colunas), desabilitadas nas pontas.
 * As setas são atalho de mouse e ficam fora da ordem de tabulação.
 * Teclado (HOME-02, ciclo 1): o trilho é UMA parada de Tab (tabindex
 * itinerante, padrão APG): só o card da vez tem tabindex=0, os outros -1;
 * ← → / Home / End movem entre os cards e o foco traz o card para a vista.
 * Assim a home fica com ≤ 25 focáveis mesmo com 4 seções de cards.
 */

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react"

import { SectionHeader } from "@/components/koru/section-header"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CarrosselProps {
  titulo: string
  idTitulo: string
  /** Rótulo pequeno acima do título (seções da home). */
  rotulo?: string
  /** Texto curto abaixo do cabeçalho. */
  descricao?: string
  /** Faixa de banner no topo da seção (opcional). */
  banner?: React.ReactNode
  /** Controle extra no cabeçalho, antes das setas (ex.: a busca da /mundo, R8 M8-BUS-01). */
  acoes?: React.ReactNode
  /**
   * "pagina": cada clique na seta avança a página visível inteira (os cards
   * que cabem, alinhados ao snap), não 1 card. Usado na /mundo (M8-CAR-06,
   * PAR-01/02: o fim de qualquer trilho a ≤ 3 cliques); a home segue em "card".
   */
  passo?: "card" | "pagina"
  children: React.ReactNode
}

function reduzMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function Carrossel({ titulo, idTitulo, rotulo, descricao, banner, acoes, passo: modo = "card", children }: CarrosselProps) {
  const trilho = React.useRef<HTMLUListElement>(null)
  const [pontas, setPontas] = React.useState({ inicio: true, fim: false })

  const medir = React.useCallback(() => {
    const el = trilho.current
    if (!el) return
    const inicio = el.scrollLeft <= 1
    const fim = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    setPontas((p) => (p.inicio === inicio && p.fim === fim ? p : { inicio, fim }))
  }, [])

  React.useEffect(() => {
    const el = trilho.current
    if (!el) return
    medir()
    el.addEventListener("scroll", medir, { passive: true })
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", medir)
      ro.disconnect()
    }
  }, [medir])

  const passo = React.useCallback((direcao: 1 | -1) => {
    const el = trilho.current
    if (!el) return
    const card = el.querySelector("li")
    const umCard = card ? card.getBoundingClientRect().width + 10 : el.clientWidth * 0.8
    let largura = umCard
    if (modo === "pagina" && card) {
      // Área visível do trilho (sem os recuos) → quantos cards inteiros cabem.
      const estilo = getComputedStyle(el)
      const visivel = el.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight)
      largura = Math.max(1, Math.floor((visivel + 10) / umCard)) * umCard
    }
    el.scrollBy({ left: direcao * largura, behavior: reduzMovimento() ? "auto" : "smooth" })
  }, [modo])

  // ← → só agem com o foco dentro do carrossel (A11Y-04), nunca na página.
  function teclas(e: React.KeyboardEvent<HTMLUListElement>) {
    const links = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>(":scope > li a[href]"))
    const i = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (i < 0) return
    const destino =
      e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? links.length - 1 : -1
    const alvo = links[destino]
    if (alvo) {
      e.preventDefault()
      setDaVez(destino)
      alvo.tabIndex = 0
      alvo.focus()
    }
  }

  // Tabindex itinerante: depois da hidratação, só o card da vez fica na ordem de Tab.
  const [daVez, setDaVez] = React.useState(0)
  React.useEffect(() => {
    const links = trilho.current?.querySelectorAll<HTMLAnchorElement>(":scope > li a[href]")
    links?.forEach((a, i) => (a.tabIndex = i === Math.min(daVez, links.length - 1) ? 0 : -1))
  }, [daVez, children])

  const rolavel = !(pontas.inicio && pontas.fim)
  const setas = (
    <div className={cn("flex gap-2.5", !rolavel && "invisible")} aria-hidden="true">
      <Seta direcao={-1} desabilitada={pontas.inicio} onClick={() => passo(-1)} />
      <Seta direcao={1} desabilitada={pontas.fim} onClick={() => passo(1)} />
    </div>
  )

  return (
    <section aria-labelledby={idTitulo} className="overflow-x-clip">
      {banner}
      <div className="site-container">
        {rotulo && <p className="mb-2 text-leitura-rotulo font-bold uppercase">{rotulo}</p>}
        <SectionHeader
          id={idTitulo}
          titulo={titulo}
          acoesMobile
          tamanho={rotulo ? "grande" : "pequeno"}
          classeAcoes={acoes ? "w-full sm:w-auto" : undefined}
          acoes={
            // Sempre montadas no desktop (IDV-06, CLS = 0): o servidor não sabe
            // se o trilho rola; tirar as setas depois encolhia o cabeçalho 25px
            // e puxava a página. Sem rolagem elas só ficam invisíveis.
            acoes ? (
              <>
                {acoes}
                {setas}
              </>
            ) : (
              setas
            )
          }
        />
        {descricao && <p className="mt-3 mb-4 max-w-[62ch] text-ui">{descricao}</p>}
      </div>
      <ul
        role="list"
        ref={trilho}
        onKeyDown={teclas}
        // A11Y-03: o snap obrigatório pode devolver o card focado meio fora da
        // tela; alinha o card inteiro ao início ao receber foco por teclado.
        onFocus={(e) => {
          const card = (e.target as HTMLElement).closest("li")
          if (card) setDaVez(Array.prototype.indexOf.call(e.currentTarget.children, card))
          if (card && e.target.matches(":focus-visible"))
            card.scrollIntoView({ inline: "start", block: "nearest", behavior: reduzMovimento() ? "auto" : "smooth" })
        }}
        className={cn(
          "scrollbar-hide flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain pt-1 pb-2",
          // Alinha o 1º card ao contêiner e deixa o trilho sangrar à direita.
          "ps-[var(--gutter)] pe-[62px] scroll-ps-[var(--gutter)] sm:ps-5 sm:scroll-ps-5",
          "2xl:ps-[calc((100%-var(--grid-max))/2+20px)] 2xl:pe-[calc((100%-var(--grid-max))/2+20px)] 2xl:scroll-ps-[calc((100%-var(--grid-max))/2+20px)]",
          "lg:pe-5"
        )}
      >
        {children}
      </ul>
    </section>
  )
}

function Seta({ direcao, desabilitada, onClick }: { direcao: 1 | -1; desabilitada: boolean; onClick: () => void }) {
  // UI-02: a secundária do sistema em círculo (size="icone"); desabilitada = fio tracejado (button.tsx).
  return (
    <Button variant="secundaria" size="icone" tabIndex={-1} onClick={onClick} disabled={desabilitada} className="disabled:cursor-default">
      {direcao === 1 ? <ArrowRightIcon aria-hidden="true" className="size-5" /> : <ArrowLeftIcon aria-hidden="true" className="size-5" />}
      <span className="sr-only">{direcao === 1 ? "Próximos" : "Anteriores"}</span>
    </Button>
  )
}
