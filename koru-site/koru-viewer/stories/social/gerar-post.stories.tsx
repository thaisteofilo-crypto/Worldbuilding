import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { GerarPost } from "@/components/social/gerar-post"
import { obraPorSlug } from "@/lib/navigation"

/*
 * "Gerar post" do admin. A prévia (dados em /og/dados e PNGs em /og) é
 * gerada pelo servidor do Next: aqui só o gatilho fechado.
 */
const meta = {
  title: "Social/GerarPost",
  component: GerarPost,
  args: { obra: obraPorSlug("contos/amara")! },
  argTypes: { obra: { control: false } },
} satisfies Meta<typeof GerarPost>
export default meta
type Story = StoryObj<typeof meta>

export const ContoDeAmara: Story = {}
export const CapituloDoLivro: Story = { args: { obra: obraPorSlug("livro/05")! } }
