"use client"

/*
 * Texto e voz juntos (AUD-05, LEI-06).
 * - Enquanto a faixa da página toca (ou está pausada), o parágrafo narrado
 *   ganha um fio preto de 2px na margem (data-voz), sem precisar do modo
 *   imersivo. O rolar-junto continua opt-in (modo imersivo). Os outros parágrafos não perdem
 *   opacidade; o foco nunca sai de onde a leitora deixou.
 * - Qualquer rolagem feita pela leitora (roda, arrastar no toque, teclas de
 *   rolagem) desliga o acompanhamento; "Voltar à voz" religa com 1 toque.
 *   As teclas só são observadas: nada é interceptado nem impedido.
 * - Ao pausar, o texto rola até onde a voz parou, se ela estiver fora do
 *   terço de cima da tela.
 * Sem interface própria: o flutuante "Voltar à voz" é da CromoLeitura.
 */

import * as React from "react"

import { alturaDoTopo, rolarAteParagrafo } from "@/lib/reading/observador-paragrafos"
import { assinarAudio, desviar, lerAudio } from "@/components/audio/audio-store"

let programadaAte = 0

/** A rolagem atual foi feita pelo acompanhamento (não pela leitora)? */
export function rolagemProgramada(): boolean {
  return performance.now() < programadaAte
}

function rolarProgramado(id: string) {
  // Janela em que a rolagem é do acompanhamento (a CromoLeitura não reage).
  programadaAte = performance.now() + 1200
  rolarAteParagrafo(id, true)
}

function noTercoDeCima(id: string): boolean {
  const el = document.getElementById(id)
  if (!el) return true
  const r = el.getBoundingClientRect()
  const topo = alturaDoTopo()
  return r.top >= topo - 4 && r.top <= topo + (window.innerHeight - topo) / 3
}

export function Imersivo({ slug }: { slug: string }) {
  React.useEffect(() => {
    let marcado: HTMLElement | null = null
    let anterior = lerAudio()

    const desmarcar = () => {
      marcado?.removeAttribute("data-voz")
      marcado = null
    }

    const aplicar = () => {
      const a = lerAudio()
      const daPagina = a.atual?.faixa.slug === slug && a.pagina?.faixa.id === a.atual?.faixa.id

      // Marcador da voz.
      const ativa = a.estado !== "parado" && a.estado !== "erro"
      if (daPagina && ativa && a.paragrafo) {
        const el = document.getElementById(a.paragrafo)
        if (el !== marcado) {
          desmarcar()
          if (el) {
            el.setAttribute("data-voz", "")
            marcado = el
          }
        }
      } else {
        desmarcar()
      }

      // Acompanhar a voz.
      const mudouParagrafo = a.paragrafo !== anterior.paragrafo
      const religou = a.seguindo && !anterior.seguindo
      if (daPagina && a.imersivo && a.seguindo && a.paragrafo && (mudouParagrafo || religou)) {
        if (a.estado === "tocando" || a.estado === "carregando" || religou) rolarProgramado(a.paragrafo)
      }

      // Pausou: o texto vai até onde a voz parou.
      if (daPagina && a.paragrafo && anterior.estado === "tocando" && a.estado === "pausado") {
        if (!noTercoDeCima(a.paragrafo)) rolarProgramado(a.paragrafo)
      }

      anterior = a
    }

    const manual = () => {
      if (lerAudio().seguindo) desviar()
    }
    // Rolagem pelo teclado (setas, PageDown, espaço) é detectada pelo próprio
    // evento de rolagem, sem escutar teclas no window (A11Y-04): qualquer
    // rolagem fora da janela programada é da leitora.
    const rolou = () => {
      if (!rolagemProgramada()) manual()
    }

    const tirar = assinarAudio(aplicar)
    aplicar()
    window.addEventListener("wheel", manual, { passive: true })
    window.addEventListener("touchmove", manual, { passive: true })
    window.addEventListener("scroll", rolou, { passive: true })
    return () => {
      tirar()
      desmarcar()
      window.removeEventListener("wheel", manual)
      window.removeEventListener("touchmove", manual)
      window.removeEventListener("scroll", rolou)
    }
  }, [slug])

  return null
}
