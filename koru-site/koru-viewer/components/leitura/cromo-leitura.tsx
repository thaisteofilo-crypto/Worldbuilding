"use client"

/*
 * Moldura viva da leitura (LEI-06; R6: CTL-01, PAR-05).
 * - Liga o observador de parágrafos ao texto e oferece a faixa da página
 *   ao áudio global.
 * - Monta a caixa de controles única (ControlesLeitura): Ouvir, tamanho da
 *   letra (com as ações raras) e Sumário, a mesma nos 4 tipos de leitura e
 *   nas 2 larguras.
 * - Interface que some: rolar para baixo esconde o cabeçalho e a caixa
 *   (≤ 300ms); rolar para cima ou tocar no meio do texto traz de volta. Sob
 *   movimento reduzido, nada desliza: só some.
 * - Só a rolagem FEITA PELA LEITORA (roda, toque, teclas, barra de rolagem)
 *   recolhe a interface. A rolagem do programa (retomada no parágrafo
 *   salvo, "Continuar" da home, fontes que trocam de métrica) não recolhe:
 *   a página abre com cabeçalho e caixa à vista (PAR-01: Ouvir, Aa e
 *   Sumário a 1 toque também na retomada).
 * - Ordem de foco (A11Y-12, BP-01): a caixa é fixa na base, mas no DOM vem
 *   logo antes do texto (portal numa âncora inserida antes da grade do
 *   corpo): título → controles → texto → fim. O Sumário fica a poucos Tabs.
 * - "Voltar à voz" só aparece quando o modo imersivo perdeu a voz por
 *   rolagem manual.
 */

import * as React from "react"
import dynamic from "next/dynamic"
import { createPortal } from "react-dom"

import type { Obra } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { FloatingStack } from "@/components/ui/floating-button"
import { observarParagrafos } from "@/lib/reading/observador-paragrafos"
import { useMedicaoLeitura } from "@/lib/reading/medicao"
import { definirLeitura, definirPagina, lerAudio, useAudio, voltarAVoz, type OfertaAudio } from "@/components/audio/audio-store"
import { ControlesLeitura } from "@/components/leitura/controles-leitura"
import { useEscalaAntesDaPintura } from "@/components/leitura/ajuste-texto"
import controles from "@/components/leitura/controles-leitura.module.css"
import { rolagemProgramada } from "@/lib/reading/rolagem-programada"
import type { ItemSumario } from "@/components/leitura/leitura-shell"
import styles from "@/components/leitura/leitura.module.css"

/* PERF-03: a retomada só lê o aparelho/conta depois da hidratação e não tem
 * marcação inicial (o aviso nasce oculto); baixa à parte, em paralelo. */
const Retomada = dynamic(() => import("@/components/leitura/retomada").then((m) => m.Retomada), { ssr: false })

/* PERF-03: texto e voz juntos só existem com faixa publicada; sem áudio, nada baixa. */
const Imersivo = dynamic(() => import("@/components/leitura/imersivo").then((m) => m.Imersivo), { ssr: false })

const LIMIAR_PX = 8
const TOPO_PX = 120
/* Rolagem que chega até este tempo depois de um gesto é da leitora (a
 * inércia do toque continua rolando um pouco depois de soltar o dedo). */
const GESTO_MS = 2500
const GESTOS = ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"] as const
const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** Mostra cabeçalho e caixa (o cabeçalho do site escuta "koru:cromo"). */
function mostrarCromo() {
  document.documentElement.removeAttribute("data-cromo-oculto")
  window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel: true } }))
}
const INTERATIVO =
  'a, button, input, select, textarea, summary, label, [role=button], [tabindex]:not([tabindex="-1"]), [data-glossario-termo]'

interface CromoLeituraProps {
  obra: Obra
  itens: readonly ItemSumario[]
  oferta: OfertaAudio | null
  extras?: React.ReactNode
}

const ouvindo = () => lerAudio().estado === "tocando"

export function CromoLeitura({ obra, itens, oferta, extras }: CromoLeituraProps) {
  const [oculto, setOculto] = React.useState(false)
  const audio = useAudio()
  const seguindoVoz = audio.imersivo && audio.seguindo && audio.estado === "tocando"
  const perdeuVoz = Boolean(
    audio.imersivo && !audio.seguindo && audio.atual && audio.atual.faixa.slug === obra.slug && audio.estado !== "parado"
  )

  useMedicaoLeitura(obra.slug, ouvindo)
  // CTL-02: o tamanho de letra salvo vale antes da primeira pintura (SSR).
  useEscalaAntesDaPintura()

  // A11Y-12, BP-01: âncora da caixa antes da grade do corpo (ordem de foco =
  // ordem de leitura). No SSR e na hidratação a caixa fica onde a página a
  // montou; antes da 1ª pintura do cliente ela passa para a âncora.
  const [ancora, setAncora] = React.useState<HTMLElement | null>(null)
  useIsoLayoutEffect(() => {
    const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
    const grade = corpo?.parentElement
    if (!grade?.parentElement) return
    const el = document.createElement("div")
    el.setAttribute("data-slot", "ancora-controles")
    el.style.display = "contents"
    grade.parentElement.insertBefore(el, grade)
    setAncora(el)
    return () => {
      el.remove()
      setAncora(null)
    }
  }, [obra.slug])

  // Observador de parágrafos + classe da moldura no <html>.
  React.useEffect(() => {
    const raiz = document.documentElement
    raiz.classList.add(styles.cromo, controles.semPainel)
    const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
    const parar = corpo ? observarParagrafos(corpo, obra.slug) : () => {}
    return () => {
      parar()
      raiz.classList.remove(styles.cromo, controles.semPainel)
      raiz.removeAttribute("data-cromo-oculto")
      raiz.removeAttribute("data-seguindo-voz")
    }
  }, [obra.slug])

  // Página de leitura aberta: o mini-player do mobile abre lugar para o Sumário.
  React.useEffect(() => {
    definirLeitura(true)
    return () => definirLeitura(false)
  }, [])

  // A página oferece a faixa dela ao áudio global.
  React.useEffect(() => {
    definirPagina(oferta)
    return () => definirPagina(null)
  }, [oferta])

  // Some ao rolar para baixo (só a rolagem da leitora), volta ao rolar para cima.
  React.useEffect(() => {
    let ultimoY = window.scrollY
    let quadro = 0
    let gesto = -Infinity
    let reforco = 0
    const marcarGesto = () => {
      gesto = performance.now()
    }
    const aoRolar = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - ultimoY
        const daLeitora = performance.now() - gesto < GESTO_MS
        // PAR-01: rolagem do programa (retomada no parágrafo salvo, âncora do
        // "Continuar") não recolhe nada; e o cabeçalho do site, que tem o
        // próprio "some ao rolar", volta junto. Ajustes pequenos depois que a
        // leitora já rolou (fontes, imagens) não mexem na interface.
        if (!daLeitora && !rolagemProgramada()) {
          ultimoY = y
          const salto = Math.abs(delta) > window.innerHeight / 2
          if (!salto && gesto !== -Infinity) return
          if (document.documentElement.hasAttribute("data-seguindo-voz")) return
          window.clearTimeout(reforco)
          mostrarCromo()
          reforco = window.setTimeout(mostrarCromo, 80)
          setOculto(false)
          return
        }
        if (Math.abs(delta) < LIMIAR_PX) return
        ultimoY = y
        let proximo: boolean | null = null
        if (y < TOPO_PX) proximo = false
        else if (delta > 0) proximo = true
        else if (!rolagemProgramada()) proximo = false
        if (proximo === null) return
        // Direto no <html>, no mesmo quadro: o cabeçalho começa a sair sem
        // esperar a renderização do React (≤ 300ms do gesto até sumir).
        const imersivo = document.documentElement.hasAttribute("data-seguindo-voz")
        if (proximo || imersivo) document.documentElement.setAttribute("data-cromo-oculto", "")
        else document.documentElement.removeAttribute("data-cromo-oculto")
        setOculto(proximo)
      })
    }
    // Tocar no meio do texto (fora de links e botões) alterna o modo imersivo
    // em 1 toque: esconde a interface se ela está à vista, traz de volta se não.
    const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
    const aoTocar = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement | null
      if (alvo?.closest(INTERATIVO)) return
      if (window.getSelection()?.toString()) return
      const escondida = document.documentElement.hasAttribute("data-cromo-oculto")
      if (escondida) document.documentElement.removeAttribute("data-cromo-oculto")
      else document.documentElement.setAttribute("data-cromo-oculto", "")
      setOculto(!escondida)
    }
    GESTOS.forEach((g) => window.addEventListener(g, marcarGesto, { passive: true, capture: true }))
    window.addEventListener("scroll", aoRolar, { passive: true })
    corpo?.addEventListener("click", aoTocar)
    return () => {
      cancelAnimationFrame(quadro)
      window.clearTimeout(reforco)
      GESTOS.forEach((g) => window.removeEventListener(g, marcarGesto, { capture: true }))
      window.removeEventListener("scroll", aoRolar)
      corpo?.removeEventListener("click", aoTocar)
    }
  }, [])

  const esconder = oculto || seguindoVoz
  React.useEffect(() => {
    const raiz = document.documentElement
    if (esconder) raiz.setAttribute("data-cromo-oculto", "")
    else raiz.removeAttribute("data-cromo-oculto")
    if (seguindoVoz) raiz.setAttribute("data-seguindo-voz", "")
    else raiz.removeAttribute("data-seguindo-voz")
    // O cabeçalho (P4) tem o próprio "some ao rolar": avisa para ele seguir
    // o cromo (ex.: tocar no texto traz os dois de volta juntos).
    window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel: !esconder } }))
  }, [esconder, seguindoVoz])

  return (
    <>
      <Retomada slug={obra.slug} />
      {oferta && <Imersivo slug={obra.slug} />}
      {ancora ? (
        createPortal(<ControlesLeitura obra={obra} itens={itens} oferta={oferta} extras={extras} />, ancora)
      ) : (
        <ControlesLeitura obra={obra} itens={itens} oferta={oferta} extras={extras} />
      )}
      {perdeuVoz && (
        <FloatingStack
          data-slot="voltar-a-voz"
          className="left-1/2 right-auto -translate-x-1/2"
          // Acima da caixa de controles (--flutuantes-h, medida por ela).
          style={{ bottom: "calc(18px + env(safe-area-inset-bottom) + var(--player-h) + var(--flutuantes-h, 0px))" }}
        >
          <Button variant="secundaria" onClick={voltarAVoz} className="shadow-float">
            Voltar à voz
          </Button>
        </FloatingStack>
      )}
    </>
  )
}
