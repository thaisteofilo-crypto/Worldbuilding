import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

const meta = {
  title: "UI/Skeleton",
  component: Skeleton,
  args: { className: "h-6 w-64" },
} satisfies Meta<typeof Skeleton>
export default meta
type Story = StoryObj<typeof meta>

export const Bloco: Story = {}
export const Pilula: Story = { args: { className: "h-12 w-56 rounded-full" } }
/* Bloco solto com rótulo: vira um status próprio (role="status", aria-busy).
   Sem rótulo, é decorativo (aria-hidden) e quem anuncia é o SkeletonContainer. */
export const ComRotulo: Story = { name: "Com rótulo (status)", args: { "aria-label": "Carregando a capa", className: "aspect-[2.66] w-full max-w-md rounded-md" } }
/* Esqueleto → conteúdo: o conteúdo entra por opacidade (0.01 → 1, 200ms
   ease-out) dentro de .chega, o mesmo invólucro de CorpoAdiado. Mesma
   altura, sem salto de layout. */
function Chegada() {
  const [pronto, setPronto] = React.useState(false)
  return (
    <div className="flex max-w-md flex-col gap-4">
      <Button variant="secundaria" size="compacto" className="self-start" onClick={() => setPronto((v) => !v)}>
        {pronto ? "Voltar ao esqueleto" : "Carregar"}
      </Button>
      <div className="h-[120px]">
        {pronto ? (
          <div className="chega">
            <div className="flex flex-col gap-3">
              <p className="h-8 font-serif text-obra font-medium">A dissolução de Amara</p>
              <p className="font-serif text-ui">O Bomi Veh ficou azul-frio. Foi a única vez.</p>
            </div>
          </div>
        ) : (
          <SkeletonContainer aria-label="Carregando o conto" className="gap-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </SkeletonContainer>
        )}
      </div>
    </div>
  )
}

export const ChegadaDoConteudo: Story = { name: "Esqueleto → conteúdo (fade)", render: () => <Chegada /> }
export const ComContainer: Story = {
  name: "SkeletonContainer",
  render: () => (
    <SkeletonContainer aria-label="Carregando o conto" className="max-w-md gap-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
    </SkeletonContainer>
  ),
}
