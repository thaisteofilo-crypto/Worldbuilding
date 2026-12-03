import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  Card3D,
  Card3DBadge,
  Card3DContent,
  Card3DDescription,
  Card3DImage,
  Card3DOverlay,
  Card3DTitle,
} from "@/components/ui/card-3d"

/*
 * Cartão 3D: inclinação de no máximo 6° só com mouse e sem reduced-motion
 * (transição de 150ms ease-out); no toque fica parado. Cor de fundo da
 * paleta (jan, abr, set, dez, nov); texto em ink, ou papel nos escuros
 * (`tom="papel"`). Mar, mai e ago ficam de fora.
 */
const meta = {
  title: "UI/Card3D",
  component: Card3D,
  render: () => (
    <div className="w-64">
      <Card3D>
        <Card3DImage color="var(--color-jan)" />
        <Card3DContent>
          <div>
            <Card3DTitle>Temiku</Card3DTitle>
            <Card3DDescription>Equilíbrio instável entre luz baixa e luz alta.</Card3DDescription>
          </div>
          <Card3DBadge>Livro</Card3DBadge>
        </Card3DContent>
      </Card3D>
    </div>
  ),
} satisfies Meta<typeof Card3D>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}

export const CorEscura: Story = {
  render: () => (
    <div className="w-64">
      <Card3D tom="papel">
        <Card3DImage color="var(--color-nov)" />
        <Card3DContent>
          <div>
            <Card3DTitle>Onkweri</Card3DTitle>
            <Card3DDescription>Bomi Veh solidificado, denso e escuro.</Card3DDescription>
          </div>
        </Card3DContent>
      </Card3D>
    </div>
  ),
}

export const Invertido: Story = {
  render: () => (
    <div className="w-64">
      <Card3D>
        <Card3DImage color="var(--color-abr)" />
        <Card3DContent inverted>
          <div>
            <Card3DTitle>Luz Temu</Card3DTitle>
            <Card3DDescription>Teto lilás-frio.</Card3DDescription>
          </div>
          <Card3DBadge>Luz</Card3DBadge>
        </Card3DContent>
      </Card3D>
    </div>
  ),
}

export const ComVeu: Story = {
  render: () => (
    <div className="w-64">
      <Card3D tom="papel">
        <Card3DImage color="var(--color-set)" />
        <Card3DOverlay />
        <Card3DContent>
          <Card3DTitle>Luz Oru</Card3DTitle>
        </Card3DContent>
      </Card3D>
    </div>
  ),
}

export const Grade: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3">
      {["var(--color-jan)", "var(--color-abr)", "var(--color-dez)"].map((cor, i) => (
        <Card3D key={cor}>
          <Card3DImage color={cor} />
          <Card3DContent>
            <Card3DTitle>Conto {i + 1}</Card3DTitle>
          </Card3DContent>
        </Card3D>
      ))}
    </div>
  ),
}
