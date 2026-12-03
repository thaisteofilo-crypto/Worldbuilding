import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { VerPaginaInicial } from "@/components/admin/ver-pagina-inicial"

/* Site → Textos do site: a única ação primária da aba (abre a home em outra aba). */
const meta = {
  title: "Admin/VerPaginaInicial",
  component: VerPaginaInicial,
} satisfies Meta<typeof VerPaginaInicial>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
