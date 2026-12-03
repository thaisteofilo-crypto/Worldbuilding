"use client"

/*
 * Mini-player fixo na base (AUD-01, MOB-02): 64px + safe-area, no máximo
 * 4 controles (play/pausa, −15 s, +15 s e "Mais", que abre o player
 * completo com velocidade), trilho de 1px preto no topo, título em sans.
 * Sem relógio e sem números (LEI-05). Carregamento e erro têm estado
 * próprio; no fim da faixa oferece o próximo texto sem tocar sozinho.
 *
 * R6 (CTL-01, PAR-04): numa página de leitura cuja faixa é a que toca, o
 * play/pausa é o "Ouvir" da caixa de controles (components/leitura/
 * controles-leitura.tsx); aqui ficam título, −15 s, +15 s e "Mais" (velocidade).
 * Sem ação repetida na mesma tela. Fora da leitura (ou com a faixa de outro
 * texto tocando), os 4 controles de sempre.
 * UI-02: todos os botões são o Button de components/ui (segmentado em
 * círculo para fechar e "Mais"; secundaria para "Tentar de novo").
 */

import * as React from "react"
import Link from "next/link"
import { DotsThreeIcon, XIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { fechar, tocar, useAudio } from "@/components/audio/audio-store"
import { BotaoPlay, BotoesSalto, PlayerSumario } from "@/components/audio/player-sumario"
import { consumirFocoPendente } from "@/components/audio/player-inicio"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"

export function MiniPlayer() {
  const { atual, estado, t, duracao, leitura, pagina } = useAudio()
  // O play/pausa desta faixa já está na caixa de controles da página.
  const playNaCaixa = leitura && Boolean(atual && pagina && atual.faixa.id === pagina.faixa.id)
  const [aberto, setAberto] = React.useState(false)
  const caixa = React.useRef<HTMLDivElement>(null)

  // "Ouvir" pelo teclado (mobile): o flutuante some e este chunk chega por
  // import dinâmico; o foco vem para o Pausar em vez de cair no <body> (AUD-02).
  React.useEffect(() => {
    if (!consumirFocoPendente()) return
    if (document.activeElement && document.activeElement !== document.body) return
    caixa.current?.querySelector<HTMLElement>("[data-slot=play-pausa]")?.focus()
  }, [])

  if (!atual) return null

  const fracao = duracao > 0 ? Math.min(1, t / duracao) : 0
  const proxima = atual.proxima

  return (
    <div
      ref={caixa}
      data-slot="mini-player"
      role="region"
      aria-label="Player de áudio"
      className="fixed inset-x-0 bottom-0 z-40 bg-paper pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-mist-200">
        <div className="h-full origin-left bg-ink" style={{ transform: `scaleX(${fracao})` }} />
      </div>
      <div className="site-container flex h-16 items-center gap-2 lg:max-w-3xl">
        {estado === "erro" ? (
          <>
            <p role="alert" className="min-w-0 flex-1 text-ui">
              Não foi possível tocar o áudio.
            </p>
            <Button variant="secundaria" size="compacto" onClick={() => tocar()}>
              Tentar de novo
            </Button>
            <Button variant="segmentado" size="icone" onClick={() => fechar()} aria-label="Fechar o player">
              <XIcon aria-hidden="true" className="size-5" />
            </Button>
          </>
        ) : estado === "fim" ? (
          <>
            {!playNaCaixa && <BotaoPlay />}
            {proxima ? (
              <Link
                href={proxima.obra.href}
                className="inline-flex min-h-11 min-w-0 flex-1 items-center text-ui font-medium underline underline-offset-4"
              >
                <span className="truncate">Próximo: {proxima.obra.titulo}</span>
              </Link>
            ) : (
              <p className="min-w-0 flex-1 truncate text-ui font-medium">Fim do áudio</p>
            )}
            <Button variant="segmentado" size="icone" onClick={() => fechar()} aria-label="Fechar o player">
              <XIcon aria-hidden="true" className="size-5" />
            </Button>
          </>
        ) : (
          <>
            {!playNaCaixa && <BotaoPlay />}
            {/* miniatura do grafismo Doppler da obra (07 §Uso no site) */}
            <span className="relative size-10 shrink-0 overflow-hidden rounded-sm">
              <GrafismoDoppler chave={atual.obra.slug} ajuste="cobrir" />
            </span>
            <p className="min-w-0 flex-1 truncate text-ui font-medium">{atual.obra.titulo.split(" · ")[0]}</p>
            <BotoesSalto />
            <Sheet open={aberto} onOpenChange={setAberto}>
              <SheetTrigger asChild>
                <Button variant="segmentado" size="icone" aria-label="Mais opções do áudio">
                  <DotsThreeIcon aria-hidden="true" className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" rotuloFechar="Fechar">
                <SheetHeader>
                  <SheetTitle>{atual.obra.titulo}</SheetTitle>
                  <SheetDescription className="sr-only">
                    Controles do áudio. O texto completo está na página.
                  </SheetDescription>
                </SheetHeader>
                <div className="site-container pb-2">
                  <PlayerSumario variante="sheet" aoIrAoTexto={() => setAberto(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </>
        )}
      </div>
    </div>
  )
}
