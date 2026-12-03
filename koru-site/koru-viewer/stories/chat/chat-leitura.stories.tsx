import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, userEvent, within } from "storybook/test"

import { ChatLeitura } from "@/components/chat/chat-leitura"
import { comFetch } from "../busca/_fetch"

/*
 * "Conversar sobre este texto": gatilho + sheet de conversa.
 * As respostas são simuladas (sem /api/koru-chat). Estados: gatilho, vazio,
 * procurando, respondida e erro (a pergunta volta ao campo; Enviar repete).
 * Campo em 16px (sem zoom no iOS), pílula; Enviar é círculo com `.press`.
 */
const meta = {
  title: "Chat/ChatLeitura",
  component: ChatLeitura,
  args: {
    slug: "contos/amara",
    titulo: "Amara · Conto de Origem",
    secao: "contos",
    gatilho: "painel",
    abertoInicial: false,
  },
  argTypes: {
    gatilho: { control: "inline-radio", options: ["painel", "flutuante"] },
    secao: { control: "inline-radio", options: ["livro", "contos", "biblia"] },
  },
} satisfies Meta<typeof ChatLeitura>
export default meta
type Story = StoryObj<typeof meta>

/** Botão de texto dentro do painel do Sumário. */
export const GatilhoPainel: Story = {}
/** Círculo da pilha flutuante. */
export const GatilhoFlutuante: Story = { args: { gatilho: "flutuante" } }
/** Sheet aberto, antes da primeira pergunta. */
export const AbertoVazio: Story = {
  parameters: { layout: "fullscreen" },
  args: { abertoInicial: true, slug: "livro/05", titulo: "Entre o lilás e o cinza", secao: "livro" },
}

const aberto = {
  parameters: { layout: "fullscreen" },
  args: { abertoInicial: true, slug: "livro/05", titulo: "Entre o lilás e o cinza", secao: "livro" },
} as const

async function perguntar() {
  // O sheet vai para um portal no <body>.
  const tela = within(document.body)
  await userEvent.type(await tela.findByLabelText("Sua pergunta"), "Por que a luz vem do teto?")
  await userEvent.click(tela.getByRole("button", { name: "Enviar pergunta" }))
  return tela
}

/** Esperando a resposta: frase inteira e reticências em onda (IDV-03). */
export const Procurando: Story = {
  ...aberto,
  beforeEach: comFetch("nunca"),
  play: async () => {
    const tela = await perguntar()
    await expect(await tela.findByText("Procurando no texto")).toBeInTheDocument()
  },
}

export const Respondida: Story = {
  ...aberto,
  beforeEach: comFetch({ atraso: 400, json: { reply: "Porque o Akwu guarda a luz no teto interno; os Ariku a espalham pelos lados." } }),
  play: async () => {
    const tela = await perguntar()
    await expect(await tela.findByText(/teto interno/)).toBeInTheDocument()
  },
}

/** API fora do ar: aviso humano; a pergunta volta ao campo para enviar de novo. */
export const Erro: Story = {
  ...aberto,
  beforeEach: comFetch("erro"),
  play: async () => {
    const tela = await perguntar()
    await expect(await tela.findByRole("alert")).toBeInTheDocument()
  },
}
