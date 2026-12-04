"use client"

/*
 * Retomada (LEI-02).
 * Ao abrir: o registro mais recente entre o aparelho (localStorage) e a
 * conta (getProgresso, contrato P6). Entre 3% e 95%, o texto abre no
 * parágrafo salvo e mostra "Você parou aqui" por 3 s, sem modal nem
 * pergunta. A posição do áudio salva vira o ponto de partida do "Ouvir".
 * Ao ler: grava { parágrafo, fração, áudio } a cada ~5 s de rolagem
 * parada, ao pausar o áudio e ao sair da página; na conta, no máximo a
 * cada 15 s.
 */

import * as React from "react"

import { cn } from "@/lib/utils"
import { getProgresso, salvarProgresso } from "@/lib/data/progress"
import {
  chegouPeloHistorico,
  deveRetomar,
  gravarProgressoLocal,
  gravarVolta,
  lerVolta,
  type PontoVolta,
  lerProgressoLocal,
  maisRecente,
  novoProgresso,
} from "@/lib/reading/progresso-local"
import {
  alturaDoTopo,
  assinarLeitura,
  lerEstadoLeitura,
  paragrafosDoTexto,
  rolarAteParagrafo,
} from "@/lib/reading/observador-paragrafos"
import type { IdParagrafo, ProgressoLeitura } from "@/lib/contracts"
import { assinarAudio, definirRetomadaAudio, lerAudio, tempoDaObra } from "@/components/audio/audio-store"
import { aplicarEscalaSalva } from "@/components/leitura/ajuste-texto"
import styles from "@/components/leitura/leitura.module.css"

const PARADO_MS = 5000
const SERVIDOR_MS = 15000
const AVISO_MS = 3000
/** Vão entre o cabeçalho e o parágrafo retomado: o aviso cabe nele, sem cobrir o texto (PAR-01). */
const VAO_AVISO_PX = 56

/** Rola até o parágrafo salvo deixando o vão do aviso acima dele. */
function rolarComAviso(id: string): boolean {
  if (!rolarAteParagrafo(id)) return false
  window.scrollBy({ top: -VAO_AVISO_PX, behavior: "instant" as ScrollBehavior })
  return true
}

/*
 * PAR-01: quem retoma vê os controles. A rolagem até o ponto salvo é para
 * baixo e a CromoLeitura recolhe o cromo nela; aqui ele volta, depois do
 * quadro em que a CromoLeitura reage à rolagem (2 quadros), com o mesmo
 * aviso que o cabeçalho escuta (koru:cromo).
 */
function mostrarCromo() {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.documentElement.removeAttribute("data-cromo-oculto")
      window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel: true } }))
    })
  )
}

/** Rola até o ponto de volta: o mesmo parágrafo, na mesma altura da tela. */
function aplicarVolta(v: PontoVolta) {
  const el = v.paragrafo ? document.getElementById(v.paragrafo) : null
  const topo = el ? el.getBoundingClientRect().top + window.scrollY - v.deslocamento : v.y
  window.scrollTo({ top: Math.max(0, topo), behavior: "instant" as ScrollBehavior })
}

/** Ponto de volta atual: o primeiro parágrafo visível abaixo do cabeçalho. */
function pontoAtual(): Omit<PontoVolta, "em"> {
  const limite = Math.max(alturaDoTopo(), 0)
  const el = paragrafosDoTexto().find((p) => p.getBoundingClientRect().bottom > limite)
  return {
    paragrafo: el?.id ?? null,
    deslocamento: el ? el.getBoundingClientRect().top : 0,
    y: window.scrollY,
  }
}

export function Retomada({ slug }: { slug: string }) {
  const [aviso, setAviso] = React.useState<"visivel" | "saindo" | null>(null)

  // Abrir no ponto salvo.
  React.useEffect(() => {
    let vivo = true
    let rolouSozinha = false
    const marcarRolagem = () => {
      rolouSozinha = true
    }
    const gestos = ["wheel", "touchmove", "keydown", "pointerdown"] as const
    gestos.forEach((g) => window.addEventListener(g, marcarRolagem, { passive: true, once: true }))

    const timers: number[] = []
    const mostrarAviso = () => {
      mostrarCromo()
      setAviso("visivel")
      timers.push(window.setTimeout(() => setAviso("saindo"), AVISO_MS - 150))
      timers.push(window.setTimeout(() => setAviso(null), AVISO_MS))
    }
    const irPara = (p: ProgressoLeitura) => {
      if (!rolarComAviso(p.paragrafo)) return false
      // Fontes trocam de métrica ao carregar: realinha se a leitora não mexeu.
      document.fonts?.ready.then(() => {
        if (vivo && !rolouSozinha && rolarComAviso(p.paragrafo)) mostrarCromo()
      })
      return true
    }

    aplicarEscalaSalva()
    const local = lerProgressoLocal(slug)
    definirRetomadaAudio(slug, local?.audioT ?? null)

    // Voltou pelo histórico (ex.: da ficha): mesmo ponto, sem aviso (MUN-01).
    const volta = chegouPeloHistorico() ? lerVolta(window.location.pathname) : null
    if (volta) {
      const reaplicar = () => {
        if (vivo && !rolouSozinha) aplicarVolta(volta)
      }
      aplicarVolta(volta)
      requestAnimationFrame(reaplicar)
      // Fontes e o fade da troca de página mudam a métrica: realinha.
      document.fonts?.ready.then(reaplicar)
      timers.push(window.setTimeout(reaplicar, 120), window.setTimeout(reaplicar, 400))
      return () => {
        vivo = false
        timers.forEach(clearTimeout)
        gestos.forEach((g) => window.removeEventListener(g, marcarRolagem))
      }
    }

    // Âncora de parágrafo (#p-N, vinda do card "Continuar"): é retomada,
    // não rolagem do navegador. Âncoras de seção ficam com o navegador.
    const hash = window.location.hash
    const alvoHash = /^#p-\d+$/.test(hash) ? (hash.slice(1) as IdParagrafo) : null
    const comAncora = Boolean(hash)
    let retomou = false
    if (alvoHash) {
      const realinhar = () => {
        if (vivo && !rolouSozinha && rolarComAviso(alvoHash)) mostrarCromo()
      }
      retomou = rolarComAviso(alvoHash)
      if (retomou) {
        requestAnimationFrame(realinhar)
        document.fonts?.ready.then(realinhar)
        // O fade da troca de página e a hidratação mexem na métrica: realinha.
        timers.push(window.setTimeout(realinhar, 120), window.setTimeout(realinhar, 400))
      }
    } else if (!comAncora && deveRetomar(local)) retomou = irPara(local)
    if (retomou) mostrarAviso()

    getProgresso(slug)
      .catch(() => null)
      .then((remoto) => {
        if (!vivo || !remoto) return
        const p = maisRecente(local, remoto)
        if (p !== remoto) return
        definirRetomadaAudio(slug, remoto.audioT)
        gravarProgressoLocal(remoto)
        if (comAncora || rolouSozinha || !deveRetomar(remoto)) return
        if (remoto.paragrafo === local?.paragrafo) return
        if (irPara(remoto) && !retomou) mostrarAviso()
      })

    return () => {
      vivo = false
      timers.forEach(clearTimeout)
      gestos.forEach((g) => window.removeEventListener(g, marcarRolagem))
    }
  }, [slug])

  // Ponto de volta (MUN-01): gravado ao rolar e na saída, antes do DOM sair.
  React.useLayoutEffect(() => {
    const caminho = window.location.pathname
    let quadro = 0
    let espera: number | undefined
    // Depois do clique num link, a rolagem que a troca de página provoca não
    // pode sobrescrever o ponto gravado (MUN-01).
    let congeladoAte = 0
    const gravar = () => {
      if (Date.now() < congeladoAte) return
      gravarVolta(caminho, pontoAtual())
    }
    const aoRolar = () => {
      window.clearTimeout(espera)
      espera = window.setTimeout(() => {
        quadro = requestAnimationFrame(gravar)
      }, 150)
    }
    // Clique em link: grava antes de a navegação trocar a página.
    const aoClicar = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.("a[href]")) return
      congeladoAte = 0
      gravar()
      congeladoAte = Date.now() + 2000
    }
    window.addEventListener("scroll", aoRolar, { passive: true })
    document.addEventListener("click", aoClicar, true)
    return () => {
      window.clearTimeout(espera)
      cancelAnimationFrame(quadro)
      window.removeEventListener("scroll", aoRolar)
      document.removeEventListener("click", aoClicar, true)
    }
  }, [slug])

  // Gravar enquanto lê.
  React.useEffect(() => {
    let ultimoServidor = 0
    let pendenteServidor: number | undefined
    let parado: number | undefined

    // Última posição conhecida desta página (sobrevive à limpeza do observador).
    let posicao: { paragrafo: IdParagrafo; pct: number } | null = null
    const tirarLeitura = assinarLeitura(() => {
      const e = lerEstadoLeitura()
      if (e.slug !== slug || e.total === 0 || e.atual < 0) return
      const el = paragrafosDoTexto()[e.atual]
      if (el) posicao = { paragrafo: el.id as IdParagrafo, pct: e.noFim ? 1 : (e.atual + 1) / e.total }
    })

    const salvar = (forcarServidor = false) => {
      if (!posicao) return
      const p = novoProgresso(slug, posicao.paragrafo, posicao.pct, tempoDaObra(slug))
      gravarProgressoLocal(p)
      const agora = Date.now()
      window.clearTimeout(pendenteServidor)
      const enviar = () => {
        ultimoServidor = Date.now()
        salvarProgresso(p).catch(() => undefined)
      }
      if (forcarServidor || agora - ultimoServidor >= SERVIDOR_MS) enviar()
      else pendenteServidor = window.setTimeout(enviar, SERVIDOR_MS - (agora - ultimoServidor))
    }

    const aoRolar = () => {
      window.clearTimeout(parado)
      parado = window.setTimeout(() => salvar(), PARADO_MS)
    }
    const aoEsconder = () => {
      if (document.visibilityState === "hidden") salvar(true)
    }
    const aoSair = () => salvar(true)

    let estadoAnterior = lerAudio().estado
    const tirarAudio = assinarAudio(() => {
      const { estado, atual } = lerAudio()
      if (estado !== estadoAnterior && estado === "pausado" && atual?.faixa.slug === slug) salvar()
      estadoAnterior = estado
    })

    window.addEventListener("scroll", aoRolar, { passive: true })
    document.addEventListener("visibilitychange", aoEsconder)
    window.addEventListener("pagehide", aoSair)
    return () => {
      salvar(true)
      tirarLeitura()
      window.clearTimeout(parado)
      window.clearTimeout(pendenteServidor)
      tirarAudio()
      window.removeEventListener("scroll", aoRolar)
      document.removeEventListener("visibilitychange", aoEsconder)
      window.removeEventListener("pagehide", aoSair)
    }
  }, [slug])

  if (!aviso) return null
  return (
    <div
      role="status"
      data-slot="aviso-retomada"
      data-saindo={aviso === "saindo" ? "" : undefined}
      className={cn(
        styles.aviso,
        "pointer-events-none fixed left-1/2 flex top-[calc(var(--header-h)+env(safe-area-inset-top)+12px)] z-30 -translate-x-1/2 rounded-full bg-ink-soft px-4 py-2 centro-otico font-sans text-ui text-paper shadow-pill"
      )}
    >
      <span>Você parou aqui</span>
    </div>
  )
}
