import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, within } from "storybook/test"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const ITENS = [
  {
    v: "akwu",
    p: "De onde vem a luz do Akwu?",
    r: "Do teto interno. Os Ariku filtram e espalham a luz para os lados; nada sobe do chão.",
  },
  {
    v: "bomi",
    p: "Quantos estados tem o Bomi Veh?",
    r: "Cinco: vivo, solidificado, preto, cinza permanente e azul-frio. O último só aconteceu uma vez, com Amara.",
  },
  {
    v: "temiku",
    p: "Por que Temiku guarda a emoção?",
    r: "Porque a luz alta acelera a dissolução. Conter é uma forma de continuar existindo.",
  },
]

const meta = {
  title: "UI/Accordion",
  component: Accordion,
  args: { defaultValue: ["akwu"] },
  render: (args) => (
    <div className="max-w-2xl">
      <Accordion {...args}>
        {ITENS.map((i) => (
          <AccordionItem key={i.v} value={i.v}>
            <AccordionTrigger>{i.p}</AccordionTrigger>
            <AccordionContent>{i.r}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  ),
} satisfies Meta<typeof Accordion>
export default meta
type Story = StoryObj<typeof meta>

/* Abre em 200ms ease-in-out até a altura auto e fecha em 150ms, por
   transição: clicar de novo no meio volta do ponto onde está, sem salto.
   Fundo e borda do item aberto transicionam em 150ms; o triângulo gira em
   200ms ease-out. O item que nasce aberto não cresce no carregamento.
   Sob reduced-motion, só o fade de 150ms, sem animar a altura.
   O gatilho tem raio de 12px (o mesmo do item): o foco por Tab desenha o
   contorno arredondado; no toque a linha encolhe para 0.98 (.press-grande). */
export const UmAberto: Story = {}
export const TodosFechados: Story = { args: { defaultValue: [] } }
export const VariosAbertos: Story = { args: { defaultValue: ["akwu", "temiku"] } }

/* Foco por teclado forçado no 1º gatilho, para ver o contorno sem Tab. */
export const FocoNoGatilho: Story = {
  args: { defaultValue: [] },
  render: (args) => (
    <div className="max-w-2xl">
      <Accordion {...args}>
        {ITENS.map((i, n) => (
          <AccordionItem key={i.v} value={i.v}>
            <AccordionTrigger className={n === 0 ? "outline-2 outline-offset-2 outline-ink" : undefined}>{i.p}</AccordionTrigger>
            <AccordionContent>{i.r}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  ),
}

/* Só teclado: Tab chega ao 1º gatilho, Enter abre, Espaço fecha, seta para
   baixo passa ao 2º, End vai ao último. */
export const Teclado: Story = {
  args: { defaultValue: [] },
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    const [primeiro, segundo, terceiro] = tela.getAllByRole("button")
    await userEvent.tab()
    await expect(primeiro).toHaveFocus()
    await expect(primeiro.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    await userEvent.keyboard("{Enter}")
    await expect(primeiro).toHaveAttribute("aria-expanded", "true")
    await expect(tela.getByRole("region", { name: ITENS[0].p })).toHaveTextContent(ITENS[0].r)
    await userEvent.keyboard(" ")
    await expect(primeiro).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{ArrowDown}")
    await expect(segundo).toHaveFocus()
    await userEvent.keyboard("{End}")
    await expect(terceiro).toHaveFocus()
  },
}

/* Item desabilitado: não abre, cursor de bloqueio e o peso não acende no
   hover. Sem opacidade (IDV-03). */
export const ItemDesabilitado: Story = {
  args: { defaultValue: [] },
  render: (args) => (
    <div className="max-w-2xl">
      <Accordion {...args}>
        {ITENS.map((i, n) => (
          <AccordionItem key={i.v} value={i.v} disabled={n === 1}>
            <AccordionTrigger>{i.p}</AccordionTrigger>
            <AccordionContent>{i.r}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: ITENS[1].p })).toBeDisabled()
  },
}
