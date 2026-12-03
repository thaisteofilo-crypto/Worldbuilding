import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ArrowRightIcon, BookOpenIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"

/*
 * Linha de lista com mídia, conteúdo e ações. `outline` leva fio mist-200,
 * `muted` fundo areia; como link (asChild + <a>) ganha hover mist-50 só
 * com mouse e altura mínima de 44px.
 */
const meta = {
  title: "UI/Item",
  component: Item,
  args: { variant: "default" },
  argTypes: { variant: { control: "inline-radio", options: ["default", "outline", "muted"] } },
  render: (args) => (
    <Item {...args} className="max-w-md">
      <ItemMedia variant="icon">
        <BookOpenIcon aria-hidden="true" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Capítulo 1 · O teto lilás</ItemTitle>
        <ItemDescription>Temiku acorda sob a luz Temu e conta os pulsos do Ngurui.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="secundaria" size="icone" aria-label="Abrir capítulo 1">
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </ItemActions>
    </Item>
  ),
} satisfies Meta<typeof Item>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Contorno: Story = { args: { variant: "outline" } }
export const Suave: Story = { args: { variant: "muted" } }

/* Como link: hover só com mouse (IDV-07), alvo mínimo de 44px (A11Y-01). */
export const ComoLink: Story = {
  render: () => (
    <Item variant="outline" asChild className="max-w-md">
      <a href="#capitulo-2">
        <ItemContent>
          <ItemTitle>Capítulo 2 · Bomi Veh saturado</ItemTitle>
          <ItemDescription>A fosforescência sobe pelas paredes do Akwu.</ItemDescription>
        </ItemContent>
      </a>
    </Item>
  ),
}

export const Grupo: Story = {
  render: () => (
    <ItemGroup className="max-w-md">
      <Item>
        <ItemHeader>
          <ItemTitle>Oruku</ItemTitle>
          <ItemDescription>Rastro azul-frio</ItemDescription>
        </ItemHeader>
        <ItemFooter>
          <ItemDescription>Sem receptor, fora do ciclo.</ItemDescription>
        </ItemFooter>
      </Item>
      <ItemSeparator />
      <Item>
        <ItemContent>
          <ItemTitle>Amara</ItemTitle>
          <ItemDescription>Dissolução em azul-frio.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
}
