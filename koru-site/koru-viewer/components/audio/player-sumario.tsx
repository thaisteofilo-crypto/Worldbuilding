"use client"

/*
 * Player completo (AUD-01, AUD-02, AUD-05).
 * - variante "painel": topo do painel do sumário (desktop) e do sheet do
 *   sumário (mobile). Antes do primeiro toque mostra só "Ouvir" e
 *   "Ouvir daqui"; depois, trilho, ±15 s, play/pausa e velocidade.
 * - variante "sheet": o player expandido do mini-player, com relógio.
 * O relógio nunca tem aria-live; o trilho é o Slider do Radix (role
 * "slider") com aria-valuetext por extenso e passo de 5 s nas setas.
 * Espaço alterna play/pausa só com o foco dentro do player.
 * UI-02: todo botão é o Button de components/ui (play = primaria em círculo;
 * ±15 s = segmentado em círculo; "Fechar o player" = secundaria).
 */

import * as React from "react"
import Link from "next/link"
import { Slider } from "radix-ui"
import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, HeadphonesIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { paragrafoVisivel } from "@/lib/reading/observador-paragrafos"
import { tempoCurto, tempoPorExtenso } from "@/lib/audio/sincronia"
import {
  alternar,
  buscar,
  fechar,
  ouvirDaqui,
  pular,
  tocarPagina,
  useAudio,
  voltarAVoz,
} from "@/components/audio/audio-store"
import { Velocidade } from "@/components/audio/velocidade"
import { consumirFocoPendente } from "@/components/audio/player-inicio"
import styles from "@/components/audio/audio.module.css"
import { Reticencias } from "@/components/leitura/reticencias"

const SALTO = 15

export function BotaoPlay({ grande = false, className }: { grande?: boolean; className?: string }) {
  const { estado, atual, pagina } = useAudio()
  const titulo = (atual ?? pagina)?.obra.titulo ?? ""
  const tocando = estado === "tocando"
  const carregando = estado === "carregando"
  // Carregando já é "tocando" para quem aperta: o rótulo diz a ação (pausar), o estado vai junto (AUD-02).
  const rotulo = carregando ? "Pausar (carregando o áudio)" : tocando ? "Pausar" : `Ouvir ${titulo}`
  return (
    <Button
      variant="primaria"
      size="icone"
      onClick={() => alternar()}
      aria-label={rotulo}
      aria-busy={carregando || undefined}
      data-slot="play-pausa"
      className={cn(grande && "size-12", className)}
    >
      {carregando ? (
        // IDV-03: carregando por forma (pontos em onda), sem apagar o ícone.
        <Reticencias className="m-0 text-read" />
      ) : tocando ? (
        <PauseIcon aria-hidden="true" className="size-5" />
      ) : (
        <PlayIcon aria-hidden="true" className="ml-0.5 size-5" />
      )}
    </Button>
  )
}

export function BotoesSalto() {
  return (
    <>
      <Button variant="segmentado" size="icone" onClick={() => pular(-SALTO)} aria-label="Voltar 15 segundos">
        <ArrowCounterClockwiseIcon aria-hidden="true" className="size-5" />
      </Button>
      <Button variant="segmentado" size="icone" onClick={() => pular(SALTO)} aria-label="Avançar 15 segundos">
        <ArrowClockwiseIcon aria-hidden="true" className="size-5" />
      </Button>
    </>
  )
}

function Trilho() {
  const { t, duracao } = useAudio()
  const d = Math.max(Math.round(duracao), 1)
  return (
    <Slider.Root
      min={0}
      max={d}
      step={5}
      value={[Math.min(Math.round(t), d)]}
      onValueChange={([v]) => buscar(v)}
      className={styles.trilho}
    >
      <Slider.Track className={styles.fio}>
        <Slider.Range className={styles.feito} />
      </Slider.Track>
      <Slider.Thumb
        data-slot="trilho"
        aria-label="Posição no áudio"
        aria-valuetext={`${tempoPorExtenso(t)} de ${tempoPorExtenso(duracao)}`}
        className={styles.marcador}
      />
    </Slider.Root>
  )
}

interface PlayerSumarioProps {
  variante?: "painel" | "sheet"
  /** Chamado depois de uma ação que leva ao texto (fecha o sheet). */
  aoIrAoTexto?: () => void
}

export function PlayerSumario({ variante = "painel", aoIrAoTexto }: PlayerSumarioProps) {
  const audio = useAudio()
  const { atual, pagina, estado, t, duracao, imersivo, seguindo, paragrafo } = audio
  const naPagina = Boolean(pagina && atual?.faixa.id === pagina.faixa.id)
  const carregada = variante === "sheet" ? Boolean(atual) : naPagina && estado !== "parado"
  const temMapa = Boolean(pagina?.faixa.mapa?.length)

  // "Ouvir" some quando o player aparece: o foco segue para o play/pausa em
  // vez de cair no <body> (A11Y-03, A11Y-04: teclado sem perder o lugar).
  const caixa = React.useRef<HTMLDivElement>(null)
  const levarFoco = React.useRef(false)
  React.useEffect(() => {
    if (!carregada) return
    // Painel escondido (lateral no mobile): o pedido fica para o mini-player.
    const botao = caixa.current?.querySelector<HTMLElement>("[data-slot=play-pausa]")
    if (!botao || botao.getClientRects().length === 0) return
    // Pedido aqui ou no PlayerInicio (antes de este chunk carregar).
    const pedido = consumirFocoPendente() || levarFoco.current
    levarFoco.current = false
    if (!pedido) return
    if (document.activeElement && document.activeElement !== document.body) return
    botao.focus()
  }, [carregada])
  const pedirFoco = (e: React.MouseEvent<HTMLButtonElement>) => {
    levarFoco.current = e.currentTarget === document.activeElement
  }

  const aoTeclar = (e: React.KeyboardEvent) => {
    if (e.key === " " && (e.target as HTMLElement).getAttribute("role") === "slider") {
      e.preventDefault()
      alternar()
    }
  }

  if (!carregada) {
    if (!pagina) return null
    return (
      <div data-slot="player" className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="secundaria"
          size="compacto"
          onClick={(e) => {
            pedirFoco(e)
            tocarPagina(pagina)
          }}
          aria-label={`Ouvir ${pagina.obra.titulo}`}
        >
          <HeadphonesIcon aria-hidden="true" />
          Ouvir
        </Button>
        {temMapa && (
          <Button
            variant="secundaria"
            size="compacto"
            onClick={() => {
              const p = paragrafoVisivel()
              if (p) ouvirDaqui(p)
              else tocarPagina(pagina)
            }}
          >
            Ouvir daqui
          </Button>
        )}
      </div>
    )
  }

  if (!atual) return null

  return (
    <div
      ref={caixa}
      data-slot="player"
      role="group"
      aria-label={`Player: ${atual.obra.titulo}`}
      onKeyDown={aoTeclar}
      className="flex flex-col gap-1"
    >
      {estado === "erro" ? (
        <p role="alert" className="text-ui">
          Não foi possível tocar o áudio agora.
        </p>
      ) : (
        <>
          <Trilho />
          {variante === "sheet" && (
            <p aria-hidden="true" className="-mt-2 flex justify-between font-sans text-caption tabular-nums">
              <span>{tempoCurto(t)}</span>
              <span>{tempoCurto(duracao)}</span>
            </p>
          )}
        </>
      )}
      <div className="flex items-center gap-2">
        <BotaoPlay grande={variante === "sheet"} />
        <BotoesSalto />
        <Velocidade className="ml-auto" />
      </div>
      {naPagina && temMapa && (
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <Button
            variant="secundaria"
            size="compacto"
            onClick={() => {
              const p = paragrafoVisivel()
              if (p) ouvirDaqui(p)
              aoIrAoTexto?.()
            }}
          >
            Ouvir daqui
          </Button>
          {imersivo && !seguindo && (
            <Button variant="secundaria" size="compacto" onClick={() => { voltarAVoz(); aoIrAoTexto?.() }}>
              Voltar à voz
            </Button>
          )}
        </div>
      )}
      {variante === "sheet" && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          {!naPagina && (
            <Link
              href={paragrafo ? `${atual.obra.href}#${paragrafo}` : atual.obra.href}
              onClick={aoIrAoTexto}
              className="press inline-flex min-h-11 items-center rounded-full px-3 text-ui underline underline-offset-4 hover:bg-mist-200"
            >
              Ir ao texto
            </Link>
          )}
          <Button
            variant="secundaria"
            size="compacto"
            onClick={() => {
              fechar()
              aoIrAoTexto?.()
            }}
          >
            Fechar o player
          </Button>
        </div>
      )}
    </div>
  )
}
