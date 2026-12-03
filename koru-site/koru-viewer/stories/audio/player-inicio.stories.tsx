import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PlayerInicio } from "@/components/audio/player-inicio"
import { audioParado, ofertaAmara } from "./_audio"

/* "Ouvir" e "Ouvir daqui" antes do primeiro toque; a faixa vem por prop (SSR). */
const meta = {
  title: "Audio/PlayerInicio",
  component: PlayerInicio,
  loaders: [async () => audioParado()],
  args: { oferta: ofertaAmara() },
} satisfies Meta<typeof PlayerInicio>
export default meta
type Story = StoryObj<typeof meta>

/** Faixa com mapa de parágrafos: oferece também "Ouvir daqui". */
export const ComMapa: Story = {}
/** Faixa sem mapa: só "Ouvir". */
export const SemMapa: Story = { args: { oferta: ofertaAmara({ comMapa: false }) } }
/** Página sem faixa publicada: não renderiza nada. */
export const SemFaixa: Story = { args: { oferta: null } }
