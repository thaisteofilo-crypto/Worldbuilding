import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ArrowRightIcon, BookOpenIcon, HeadphonesIcon, TextBIcon } from "@phosphor-icons/react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

const meta = {
  title: "UI/Button",
  component: Button,
  args: { children: "Começar a ler", variant: "primaria", size: "padrao", disabled: false, carregando: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["primaria", "secundaria", "segmentado"] },
    size: { control: "inline-radio", options: ["padrao", "compacto", "icone"] },
    disabled: { control: "boolean" },
    carregando: { control: "boolean" },
  },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>

export const Primaria: Story = {}
export const Secundaria: Story = { args: { variant: "secundaria", children: "Ver no Mundo" } }
export const Segmentado: Story = { args: { variant: "segmentado", size: "compacto", children: "Livro" } }
export const SegmentadoMarcado: Story = {
  args: { variant: "segmentado", size: "compacto", children: "Contos", "aria-pressed": true },
}
/* Estados forçados para ver sem tocar: o real vem de :active e :focus-visible
   (.press em app/globals.css: scale 0.97 em 150ms ease-out). */
export const Pressionado: Story = {
  name: "Pressionado (:active)",
  args: { style: { scale: "var(--press-scale)" } },
}
export const SecundariaPressionada: Story = {
  name: "Secundária pressionada",
  args: { variant: "secundaria", children: "Ver no Mundo", className: "bg-mist-200", style: { scale: "var(--press-scale)" } },
}
/* Hover forçado: as mesmas trocas de :hover (só com mouse), fixas. */
export const PrimariaHover: Story = {
  name: "Primária · hover (fev, sobe 3px)",
  args: { className: "bg-destaque", style: { translate: "0 var(--hover-lift)" } },
}
export const SecundariaHover: Story = {
  name: "Secundária · hover",
  args: { variant: "secundaria", children: "Ver no Mundo", className: "bg-mist-200" },
}
export const Foco: Story = {
  name: "Foco (teclado)",
  args: { variant: "secundaria", children: "Ver no Mundo", className: "outline-2 outline-offset-2 outline-ink" },
}
/* Foco real: Tab entra no botão e o contorno da camada base aparece. */
export const FocoPorTeclado: Story = {
  name: "Foco por Tab (play)",
  play: async ({ canvasElement }) => {
    const botao = within(canvasElement).getByRole("button", { name: "Começar a ler" })
    await userEvent.tab()
    await expect(botao).toHaveFocus()
    await expect(getComputedStyle(botao).outlineStyle).toBe("solid")
  },
}
export const Compacto: Story = { args: { size: "compacto", children: "Ouvir Amara" } }
export const Desabilitado: Story = { args: { disabled: true } }
export const SecundariaDesabilitada: Story = { args: { variant: "secundaria", children: "Ver no Mundo", disabled: true } }
export const Carregando: Story = { args: { carregando: true, children: "Salvando" } }
export const IconeCarregando: Story = {
  name: "Só ícone · carregando",
  args: { variant: "segmentado", size: "icone", "aria-label": "Ouvir", carregando: true, children: <HeadphonesIcon aria-hidden="true" /> },
}
/* aria-invalid: fio interno de 2px, o mesmo do campo inválido. */
export const Invalido: Story = {
  name: "aria-invalid",
  args: { variant: "secundaria", children: "Escolher capa", "aria-invalid": true },
}
export const ComIcone: Story = {
  args: {
    children: (
      <>
        <BookOpenIcon aria-hidden="true" />
        Ler Temiku
        <ArrowRightIcon aria-hidden="true" />
      </>
    ),
  },
}
export const SoIcone: Story = {
  args: {
    variant: "segmentado",
    size: "icone",
    "aria-label": "Negrito",
    children: <TextBIcon aria-hidden="true" />,
  },
}
export const PromessaNoClique: Story = {
  name: "onClick com Promise (fica ocupado)",
  args: {
    variant: "secundaria",
    children: (
      <>
        <HeadphonesIcon aria-hidden="true" />
        Ouvir o Bomi Veh
      </>
    ),
    onClick: () => new Promise((r) => setTimeout(r, 800)),
  },
  play: async ({ canvasElement }) => {
    const botao = within(canvasElement).getByRole("button", { name: "Ouvir o Bomi Veh" })
    await userEvent.click(botao)
    await expect(botao).toHaveAttribute("aria-busy", "true")
    await waitFor(() => expect(botao).not.toHaveAttribute("aria-busy"), { timeout: 2000 })
  },
}
export const ComoLink: Story = {
  name: "asChild (Link)",
  args: { asChild: true, children: <a href="#akwu">Entrar no Akwu</a> },
}
/* Link não tem `disabled`: vira aria-disabled, sai do Tab e ganha a borda tracejada. */
export const ComoLinkDesabilitado: Story = {
  name: "asChild desabilitado",
  args: { asChild: true, disabled: true, children: <a href="#akwu">Entrar no Akwu</a> },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Entrar no Akwu" })
    await expect(link).toHaveAttribute("aria-disabled", "true")
    await expect(link).toHaveAttribute("tabindex", "-1")
  },
}
