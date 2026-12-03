import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  Banner,
  BannerActions,
  BannerContent,
  BannerDescription,
  BannerImage,
  BannerOverlay,
  BannerTitle,
} from "@/components/ui/banner"
import { Button } from "@/components/ui/button"

/*
 * Banner: celular em dois blocos, md+ sobreposto. Fundo em areia; aqui o
 * `color` usa a paleta (jan e dez, nunca mar, mai ou ago atrás de texto).
 * Título sem ponto final; descrição com ponto final, sem palavra órfã.
 */
const meta = {
  title: "UI/Banner",
  component: Banner,
  args: { size: "md" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <Banner {...(args as object)}>
      <BannerImage color="var(--color-jan)" />
      <BannerOverlay />
      <BannerContent>
        <BannerTitle>A memória é a física do mundo</BannerTitle>
        <BannerDescription>
          Em Korú, o que acontece fica gravado na luz, no corpo e no chão do Akwu, e a leitura começa por Temiku.
        </BannerDescription>
        <BannerActions>
          <Button>Ler o capítulo 1</Button>
          <Button variant="secundaria">Ver os contos</Button>
        </BannerActions>
      </BannerContent>
    </Banner>
  ),
} satisfies Meta<typeof Banner>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Pequeno: Story = { args: { size: "sm" } }
export const Grande: Story = { args: { size: "lg" } }

export const CorDeDezembro: Story = {
  render: () => (
    <Banner>
      <BannerImage color="var(--color-dez)" />
      <BannerContent>
        <BannerTitle>Bomi Veh vivo</BannerTitle>
        <BannerDescription>O estado lilás em que o mundo ainda processa o que lembra.</BannerDescription>
      </BannerContent>
    </Banner>
  ),
}

export const SemImagemNoCelular: Story = {
  render: () => (
    <Banner mobileImage={false}>
      <BannerImage color="var(--color-abr)" />
      <BannerContent>
        <BannerTitle>Luz Temu</BannerTitle>
        <BannerDescription>Teto lilás-frio, vindo de cima.</BannerDescription>
      </BannerContent>
    </Banner>
  ),
}

/* Silhueta enquanto carrega (InertShell com aria-busy). */
export const Carregando: Story = {
  render: () => <Banner skeleton size="md" />,
}
