import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AreaAudio } from "@/components/admin/area-audio"
import { comToaster } from "./_amostras"

/*
 * Parte "Áudio" do documento (AUD-04, ADM-06): escolher ou arrastar o
 * arquivo, aguardar e publicar = 3 ações, estado numa linha só
 * ("Enviando N% → Preparando → Pronto para ouvir → Publicado").
 * As ações do servidor vêm de .storybook/mocks (respondem "sem servidor").
 */
const PARAGRAFOS = [
  "A luz desceu do teto do Akwu devagar.",
  "Temiku encostou a testa na pedra. Fria.",
  "O Bomi Veh pulsava lilás sob os cascos.",
]

const meta = {
  title: "Admin/AreaAudio",
  component: AreaAudio,
  decorators: [comToaster, (Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
  args: { slug: "contos/amara", paragrafos: PARAGRAFOS, publicada: null },
} satisfies Meta<typeof AreaAudio>
export default meta
type Story = StoryObj<typeof meta>

export const SemAudio: Story = {}
export const Publicado: Story = { args: { publicada: { versao: 2, duracao: 754, url: null } } }
