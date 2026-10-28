"use client"

/*
 * "Ouvir" de um slide do hero: toca a faixa da obra no <audio> global
 * (AudioRoot) sem sair da home; o mini-player aparece na base. Se a faixa
 * do slide já está tocando, o botão vira "Pausar". Retoma da posição salva
 * da obra, como o "Ouvir" da página de leitura.
 * Sem faixa publicada (nenhuma narração nem demonstração): o botão fica
 * desabilitado, com o motivo no rótulo, no mesmo lugar (sem salto).
 */

import { HeadphonesIcon, PauseIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { pausar, tocar, useAudio, type OfertaAudio } from "@/components/audio/audio-store"

const CLASSES = "bg-paper px-[29px] shadow-pill hover:bg-mist-100"

export function OuvirObra({ oferta, rotulo }: { oferta: OfertaAudio | null; rotulo: string }) {
  const { atual, estado } = useAudio()

  if (!oferta) {
    return (
      <Button variant="secundaria" className={CLASSES} disabled>
        <HeadphonesIcon aria-hidden="true" />
        Áudio em breve
      </Button>
    )
  }

  const desta = atual?.faixa.id === oferta.faixa.id
  const tocando = desta && (estado === "tocando" || estado === "carregando")

  return (
    <Button
      variant="secundaria"
      className={CLASSES}
      data-acao="ouvir"
      carregando={desta && estado === "carregando"}
      onClick={() => (tocando ? pausar() : tocar(oferta))}
    >
      {tocando ? <PauseIcon aria-hidden="true" /> : <HeadphonesIcon aria-hidden="true" />}
      {tocando ? "Pausar" : rotulo}
    </Button>
  )
}
