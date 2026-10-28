"use client"

/*
 * Moldura viva da leitura (LEI-05, LEI-06, MOB-02).
 * - Liga o observador de parágrafos ao texto e oferece a faixa da página
 *   ao áudio global.
 * - Interface que some: rolar para baixo esconde o cabeçalho e os
 *   flutuantes (≤ 300ms); rolar para cima ou tocar no meio do texto traz
 *   de volta. Sob movimento reduzido, nada desliza: só some.
 * - Mobile: no máximo 2 flutuantes ("Sumário" e "Ouvir"), com safe-area,
 *   acima do mini-player. "Voltar à voz" só aparece quando o modo imersivo
 *   perdeu a voz por rolagem manual (e aí o "Ouvir" já virou mini-player).
 *   No fim do texto os flutuantes saem do caminho do "Próximo". Com a
 *   interface escondida, o "Sumário" fica à vista (LEI-07: 2 toques).
 */

import * as React from "react"
import dynamic from "next/dynamic"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { FloatingStack } from "@/components/ui/floating-button"
import { observarParagrafos, useEstadoLeitura } from "@/lib/reading/observador-paragrafos"
import { useMedicaoLeitura } from "@/lib/reading/medicao"
import { definirPagina, lerAudio, useAudio, voltarAVoz, type OfertaAudio } from "@/components/audio/audio-store"
import { OuvirBotao } from "@/components/audio/ouvir-botao"
import { SumarioTardio } from "@/components/leitura/sumario-tardio"
import { Retomada } from "@/components/leitura/retomada"
import { Imersivo, rolagemProgramada } from "@/components/leitura/imersivo"
import type { ItemSumario } from "@/components/leitura/leitura-shell"
import styles from "@/components/leitura/leitura.module.css"

/* PERF-03: o painel de conversa (Sheet, streaming) baixa à parte, fora do JS da primeira carga. */
const ChatLeitura = dynamic(() => import("@/components/chat/chat-leitura").then((m) => m.ChatLeitura), { ssr: false })

const LIMIAR_PX = 8
const TOPO_PX = 120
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
  const { noFim } = useEstadoLeitura()
  const audio = useAudio()
  const seguindoVoz = audio.imersivo && audio.seguindo && audio.estado === "tocando"
  const perdeuVoz = Boolean(
    audio.imersivo && !audio.seguindo && audio.atual && audio.atual.faixa.slug === obra.slug && audio.estado !== "parado"
  )

  useMedicaoLeitura(obra.slug, ouvindo)

  // Observador de parágrafos + classe da moldura no <html>.
  React.useEffect(() => {
    const raiz = document.documentElement
    raiz.classList.add(styles.cromo)
    const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
    const parar = corpo ? observarParagrafos(corpo, obra.slug) : () => {}
    return () => {
      parar()
      raiz.classList.remove(styles.cromo)
      raiz.removeAttribute("data-cromo-oculto")
      raiz.removeAttribute("data-seguindo-voz")
    }
  }, [obra.slug])

  // A página oferece a faixa dela ao áudio global.
  React.useEffect(() => {
    definirPagina(oferta)
    return () => definirPagina(null)
  }, [oferta])

  // Some ao rolar para baixo, volta ao rolar para cima.
  React.useEffect(() => {
    let ultimoY = window.scrollY
    let quadro = 0
    const aoRolar = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - ultimoY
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
    window.addEventListener("scroll", aoRolar, { passive: true })
    corpo?.addEventListener("click", aoTocar)
    return () => {
      cancelAnimationFrame(quadro)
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
      <FloatingStack
        data-slot="flutuantes-leitura"
        // Interface escondida: o CSS (data-cromo-oculto no <html>) tira só o
        // "Ouvir"; o "Sumário" fica (LEI-07). No fim do texto saem os dois.
        data-oculto={noFim ? "" : undefined}
        className={cn(styles.flutuantes, "lg:hidden")}
      >
        <SumarioTardio obra={obra} itens={itens} extras={extras} />
        <OuvirBotao oferta={oferta} />
      </FloatingStack>
      <FloatingStack
        data-slot="flutuante-chat"
        data-oculto={noFim ? "" : undefined}
        className={cn(styles.flutuantes, "max-lg:bottom-[calc(18px+env(safe-area-inset-bottom)+var(--player-h)+110px)]")}
      >
        <ChatLeitura slug={obra.slug} titulo={obra.titulo} secao={obra.tipo} />
      </FloatingStack>
      {perdeuVoz && (
        <FloatingStack data-slot="voltar-a-voz" className="left-1/2 right-auto -translate-x-1/2 lg:hidden">
          <button
            type="button"
            onClick={voltarAVoz}
            className="inline-flex h-12 items-center rounded-full border border-ink bg-mist-100 px-5 font-sans text-ui font-medium shadow-float hover:bg-mist-200"
          >
            Voltar à voz
          </button>
        </FloatingStack>
      )}
    </>
  )
}
