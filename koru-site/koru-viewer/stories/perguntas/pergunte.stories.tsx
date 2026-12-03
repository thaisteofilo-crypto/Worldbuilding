import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, within } from "storybook/test"

import { Pergunte } from "@/components/perguntas/pergunte"
import { comFetch } from "../busca/_fetch"

/*
 * "Pergunte ao mundo": campo único + Enviar (SB-01, MUN-05). As respostas são
 * simuladas. Estados: vazio, procurando (pulso lento; depois de 6 s, uma
 * segunda frase), respondida (com o aviso de moderação) e erro com
 * "Tentar de novo" (a pergunta volta ao campo). No modo offline o mundo
 * guarda a pergunta sem responder: vira estado com "Tentar de novo", não
 * resposta. A espera nunca passa de 15 s.
 */
const meta = {
  title: "Perguntas/Pergunte",
  component: Pergunte,
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Pergunte>
export default meta
type Story = StoryObj<typeof meta>

async function perguntar(canvasElement: HTMLElement) {
  const tela = within(canvasElement)
  await userEvent.type(tela.getByLabelText("Pergunte ao mundo"), "Do que é feito o Bomi Veh?")
  await userEvent.click(tela.getByRole("button", { name: "Enviar pergunta" }))
  return tela
}

export const Vazio: Story = {}

/** HEU-12 (R6): Enviar com o campo vazio mostra a mensagem ligada ao campo e devolve o foco a ele. */
export const EnviarSemTexto: Story = {
  name: "Enviar sem escrever (mensagem no campo)",
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    await userEvent.click(tela.getByRole("button", { name: "Enviar pergunta" }))
    await expect(await tela.findByText("Escreva sua pergunta antes de enviar.")).toBeInTheDocument()
    await expect(tela.getByLabelText("Pergunte ao mundo")).toHaveFocus()
  },
}

/** Esperando: o texto fica inteiro, só as reticências ondulam (IDV-03). */
export const Procurando: Story = {
  beforeEach: comFetch("nunca"),
  play: async ({ canvasElement }) => {
    const tela = await perguntar(canvasElement)
    await expect(await tela.findByText("Procurando a resposta")).toBeInTheDocument()
  },
}

export const Respondida: Story = {
  beforeEach: comFetch({
    atraso: 600,
    json: { reply: "Da memória acumulada de tudo o que pisou nele. Vivo, ele é lilás e ainda processa." },
  }),
  play: async ({ canvasElement }) => {
    const tela = await perguntar(canvasElement)
    await expect(await tela.findByText(/só aparece nesta página depois que a autora aprovar/)).toBeInTheDocument()
  },
}

export const Erro: Story = {
  beforeEach: comFetch("erro"),
  play: async ({ canvasElement }) => {
    const tela = await perguntar(canvasElement)
    await expect(await tela.findByRole("button", { name: "Tentar de novo" })).toBeInTheDocument()
  },
}

/** Mundo fora do ar (modo offline): pergunta guardada, de volta ao campo, com "Tentar de novo" (MUN-05). */
export const Offline: Story = {
  beforeEach: comFetch({
    atraso: 400,
    json: { reply: "O mundo está em silêncio agora; sua pergunta ficou guardada.", id: "offline-demo" },
  }),
  play: async ({ canvasElement }) => {
    const tela = await perguntar(canvasElement)
    await expect(await tela.findByRole("button", { name: "Tentar de novo" })).toBeInTheDocument()
    await expect(tela.getByLabelText("Pergunte ao mundo")).toHaveValue("Do que é feito o Bomi Veh?")
  },
}
