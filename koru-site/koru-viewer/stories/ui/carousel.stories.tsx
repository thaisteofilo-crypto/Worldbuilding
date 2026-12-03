import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

/*
 * Carrossel sobre Embla: setas em círculo de 44px (desabilitadas com fio
 * tracejado nas pontas), pontos com alvo de 44px, teclas ← →.
 */
const CORES = ["var(--color-jan)", "var(--color-abr)", "var(--color-set)", "var(--color-dez)", "var(--color-nov)", "var(--color-jul)"]
const NOMES = ["Amara", "Oruku", "Beku", "Obaru", "Kemdi", "Temi"]

function Slides({ papel }: { papel?: boolean }) {
  return (
    <>
      {CORES.map((cor, i) => (
        <CarouselItem key={cor} className="basis-2/3 sm:basis-1/3">
          <div
            className={`flex aspect-[4/3] items-end rounded-lg p-4 font-display text-obra font-light ${papel && i === 4 ? "text-paper" : "text-ink"}`}
            style={{ backgroundColor: cor }}
          >
            {NOMES[i]}
          </div>
        </CarouselItem>
      ))}
    </>
  )
}

const meta = {
  title: "UI/Carousel",
  component: Carousel,
  render: () => (
    <Carousel className="max-w-xl" title="Personagens" subtitle="Um conto por personagem.">
      <CarouselContent>
        <Slides papel />
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  ),
} satisfies Meta<typeof Carousel>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}

export const SemTitulo: Story = {
  render: () => (
    <Carousel className="max-w-xl">
      <CarouselContent>
        <Slides />
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Carousel orientation="vertical" className="max-w-xs" opts={{ align: "start" }}>
      <CarouselContent className="h-64">
        {CORES.slice(0, 3).map((cor, i) => (
          <CarouselItem key={cor} className="basis-1/2">
            <div className="flex h-full items-end rounded-lg p-4 font-display text-obra font-light text-ink" style={{ backgroundColor: cor }}>
              {NOMES[i]}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
}
