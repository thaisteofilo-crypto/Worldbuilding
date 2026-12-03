import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Imagem } from "@/components/ui/imagem"

/* data: URL não passa pelo otimizador do Next (que não existe no Storybook). */
const SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#c9b8e8"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient></defs><rect width="400" height="250" fill="url(#g)"/></svg>`
)}`

const meta = {
  title: "UI/Imagem",
  component: Imagem,
  args: { src: SVG, alt: "Teto do Akwu em lilás-frio", width: 400, height: 250 },
} satisfies Meta<typeof Imagem>
export default meta
type Story = StoryObj<typeof meta>

// Toda imagem solta tem canto arredondado (FORM-02): o raio vem de quem usa, por className.
export const Padrao: Story = { args: { className: "rounded-md" } }
export const Fill: Story = {
  name: "fill (dentro de um contêiner)",
  args: { fill: true, className: "object-cover" },
  render: (args) => (
    <div className="relative aspect-[2.66] w-full max-w-xl overflow-hidden rounded-md">
      <Imagem {...args} />
    </div>
  ),
}
