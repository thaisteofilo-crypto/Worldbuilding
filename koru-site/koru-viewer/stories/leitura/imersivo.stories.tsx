import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Imersivo } from "@/components/leitura/imersivo"
import { buscar, definirImersivo, desviar } from "@/components/audio/audio-store"
import { audioParado, audioPausado } from "../audio/_audio"
import { ComNavegacao, OBRAS, TextoAmostra } from "./amostras"

/*
 * Texto e voz juntos (AUD-05, LEI-06). Sem interface própria: marca o
 * parágrafo que a voz está lendo com um fio preto de 2px na margem
 * (data-voz) e, no modo imersivo, rola o texto junto com a voz.
 * Estados:
 * - SemVoz: nada carregado; nenhum parágrafo marcado.
 * - Texto: a faixa da página está pausada no 2º parágrafo; o fio marca onde
 *   a voz parou, sem rolar nada (modo imersivo desligado).
 * - Voz: modo imersivo ligado; o texto segue a voz (rolagem programada).
 * - VozPerdida: a leitora rolou sozinha; o acompanhamento desliga e a
 *   CromoLeitura mostra "Voltar à voz" (aqui só o estado da store).
 * A faixa de amostra é silêncio (sem rede); o parágrafo vem do mapa da faixa.
 */
const meta = {
  title: "Leitura/Imersivo",
  component: Imersivo,
  parameters: { layout: "fullscreen" },
  args: { slug: "contos/amara" },
  render: (args) => (
    <ComNavegacao obra={OBRAS.amara}>
      <div className="site-container py-10">
        <TextoAmostra slug={args.slug} secoes={1} />
        <Imersivo {...args} />
      </div>
    </ComNavegacao>
  ),
} satisfies Meta<typeof Imersivo>
export default meta
type Story = StoryObj<typeof meta>

/** Nada tocando: o texto fica como está. */
export const SemVoz: Story = { loaders: [async () => audioParado()] }

/** Pausado no 2º parágrafo (42 s): o fio de 2px marca onde a voz parou. */
export const Texto: Story = {
  loaders: [
    async () => {
      audioPausado(true)
      definirImersivo(false)
      buscar(60)
    },
  ],
}

/** Modo imersivo: o texto segue a voz. */
export const Voz: Story = {
  loaders: [
    async () => {
      audioPausado(true)
      definirImersivo(true)
      buscar(60)
    },
  ],
}

/** A leitora rolou sozinha: o acompanhamento desliga ("Voltar à voz" religa). */
export const VozPerdida: Story = {
  loaders: [
    async () => {
      audioPausado(true)
      definirImersivo(true)
      buscar(60)
      desviar()
    },
  ],
}
