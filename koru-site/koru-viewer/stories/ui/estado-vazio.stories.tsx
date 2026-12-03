import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import { EstadoVazio } from "@/components/ui/estado-vazio"

const meta = {
  title: "UI/EstadoVazio",
  component: EstadoVazio,
  args: { frase: "Nenhum conto lido ainda. O Akwu espera." },
} satisfies Meta<typeof EstadoVazio>
export default meta
type Story = StoryObj<typeof meta>

export const SoFrase: Story = {}
export const ComAcao: Story = { args: { acao: <Button className="w-full">Começar por Amara</Button> } }
/* Como em /mundo: alinhado à esquerda, ação em link. A ilustração guarda a
   proporção 1,6 com ou sem imagem (sem salto). */
export const AEsquerda: Story = {
  name: "À esquerda (como em /mundo)",
  args: {
    className: "items-start text-left",
    frase: "O mundo ainda está sendo escrito. Comece pelo Livro.",
    acao: (
      <a href="#" className="inline-flex min-h-11 items-center font-sans text-ui underline underline-offset-4">
        Ler o Livro
      </a>
    ),
  },
}
