import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, userEvent, within } from "storybook/test"

import { ChatLeitura } from "@/components/chat/chat-leitura"
import { ChatGlobal } from "@/components/chat/chat-global"
import { sugestoesPara } from "@/components/chat/sugestoes"
import { FloatingStack } from "@/components/ui/floating-button"
import { comFetch } from "../busca/_fetch"

/** Começa sem posição guardada (cada story nasce no canto). */
const semPosicao = () => {
  for (const k of Object.keys(window.localStorage)) if (k.startsWith("koru-chat-pos:")) window.localStorage.removeItem(k)
}

/** Arrasta um elemento por ponteiro, em passos (como um dedo ou mouse). */
async function arrastar(el: Element, dx: number, dy: number) {
  const r = el.getBoundingClientRect()
  const x = r.left + 20
  const y = r.top + 20
  const ev = (tipo: string, px: number, py: number) =>
    el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, pointerId: 1, button: 0, clientX: px, clientY: py }))
  ev("pointerdown", x, y)
  for (let i = 1; i <= 8; i++) {
    ev("pointermove", x + (dx * i) / 8, y + (dy * i) / 8)
    await new Promise((ok) => setTimeout(ok, 16))
  }
  ev("pointerup", x + dx, y + dy)
}

/*
 * "Conversar com a história": o chat global, fora da leitura.
 * É o mesmo ChatLeitura sem `titulo` (sem contexto de leitura; a API
 * responde pela bíblia). Respostas simuladas, sem /api/koru-chat.
 * Estados: fechado (círculo da pilha flutuante), vazio com 3 sugestões em
 * pílulas, respondendo, respondido e erro (a pergunta volta ao campo).
 * As stories abertas não passam `persistir`: nada fica no sessionStorage.
 * Móvel: em ≥ 768px a conversa é uma janela que se arrasta pelo cabeçalho
 * (o círculo também); "Mover" + setas e "Voltar ao canto" pelo teclado.
 * A posição fica no localStorage (koru-chat-pos:*); as stories limpam.
 */
const meta = {
  title: "Chat/ChatGlobal",
  component: ChatLeitura,
  parameters: { layout: "fullscreen" },
  args: { gatilho: "flutuante", abertoInicial: true, sugestoes: sugestoesPara("/") },
  beforeEach: semPosicao,
} satisfies Meta<typeof ChatLeitura>
export default meta
type Story = StoryObj<typeof meta>

/** Fechado: o círculo leve no canto (o painel baixa na intenção). */
export const Fechado: Story = {
  parameters: { nextjs: { navigation: { pathname: "/mundo" } } },
  render: () => <ChatGlobal />,
}

/** Aberto na home, antes da primeira pergunta: 3 sugestões gerais. */
export const VazioComSugestoes: Story = {}

/** Na ficha de Temiku, as sugestões falam dela. */
export const SugestoesDaPersonagem: Story = { args: { sugestoes: sugestoesPara("/personagens/temiku") } }

/** Tocar numa sugestão envia a pergunta; a espera é dita em palavras. */
export const Respondendo: Story = {
  beforeEach: comFetch("nunca"),
  play: async () => {
    const tela = within(document.body)
    await userEvent.click(await tela.findByRole("button", { name: "De onde vem a luz do Akwu?" }))
    await expect(await tela.findByText("Procurando na história")).toBeInTheDocument()
  },
}

export const Respondido: Story = {
  beforeEach: comFetch({
    atraso: 400,
    json: { reply: "A luz desce do teto interno do Akwu. Os Ariku a filtram e a espalham pelos lados." },
  }),
  play: async () => {
    const tela = within(document.body)
    await userEvent.type(await tela.findByLabelText("Sua pergunta"), "De onde vem a luz?")
    await userEvent.click(tela.getByRole("button", { name: "Enviar pergunta" }))
    await expect(await tela.findByText(/teto interno/)).toBeInTheDocument()
  },
}

/** API fora do ar: aviso humano; a pergunta volta ao campo para enviar de novo. */
export const Erro: Story = {
  beforeEach: comFetch("erro"),
  play: async () => {
    const tela = within(document.body)
    await userEvent.click(await tela.findByRole("button", { name: "O que é Korú?" }))
    await expect(await tela.findByRole("alert")).toBeInTheDocument()
    await expect(tela.getByLabelText("Sua pergunta")).toHaveValue("O que é Korú?")
  },
}

/** Janela arrastada para o alto à esquerda (≥ 768px); "Voltar ao canto" aparece. */
export const JanelaMovida: Story = {
  play: async () => {
    const tela = within(document.body)
    await tela.findByRole("dialog")
    const alca = document.querySelector('[data-slot="alca-chat"]')
    if (!alca) return // < 768px: sheet da base, sem janela
    await arrastar(alca, -600, -400)
    await expect(await tela.findByRole("button", { name: "Voltar ao canto" })).toBeInTheDocument()
  },
}

/** Círculo fechado, arrastado para o meio da tela; um toque ainda abre. */
export const GatilhoMovido: Story = {
  parameters: { nextjs: { navigation: { pathname: "/" } } },
  render: () => <ChatGlobal />,
  play: async () => {
    const pilha = document.querySelector('[data-slot="chat-global"]')
    if (pilha) await arrastar(pilha, -200, -300)
  },
}

/**
 * Em /mundo (índice, não texto) o chat é este círculo, nunca o do painel:
 * abaixo de 1024px ele fica 10px acima de "Sumário" e desce para o canto
 * quando a pilha da leitura sai ao rolar. Um só ponto de entrada.
 */
export const AcimaDoSumario: Story = {
  parameters: { nextjs: { navigation: { pathname: "/mundo" } } },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => (
    <>
      <FloatingStack data-slot="flutuantes-leitura" className="lg:hidden">
        <button
          type="button"
          className="press inline-flex h-12 items-center rounded-full border border-ink bg-mist-100 px-4 font-sans text-ui font-medium shadow-float"
        >
          Sumário
        </button>
      </FloatingStack>
      <ChatGlobal />
    </>
  ),
}
