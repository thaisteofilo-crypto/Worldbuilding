import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { ControlesLeitura } from "@/components/leitura/controles-leitura"
import { audioParado, audioPausado } from "../audio/_audio"
import { ComNavegacao, ITENS, OBRAS, TextoAmostra, ofertaDe, type ChaveObra } from "./amostras"

type Args = Omit<React.ComponentProps<typeof ControlesLeitura>, "obra" | "oferta"> & {
  obra: ChaveObra
  comAudio: boolean
}

/*
 * Caixa de controles única da leitura (R6: CTL-01, CTL-02, PAR-02, PAR-05).
 * A mesma pílula nos 4 tipos de leitura (livro, contos, bíblia, mundo) e em
 * 390 e 1440, sempre com 3 controles na mesma ordem:
 * Ouvir (ou o estado "Áudio em breve") → Aa (tamanho da letra, com o
 * tamanho atual anunciado, e as ações raras: conversar, modo imersivo,
 * voltar ao topo) → Sumário (sheet com o progresso).
 * Fixa na base, centrada na coluna de texto; recolhe ao rolar para baixo
 * (CromoLeitura). O DOM da caixa não muda entre obras: só o estado do Ouvir.
 * R6, rodada 2 (CTL-01): o "Ouvir" tem a largura do rótulo mais longo
 * ("Áudio em breve") em todos os estados; Aa e Sumário não andam. As ações
 * raras do "Aa" são o Button do sistema (UI-02).
 */
const meta = {
  title: "Leitura/ControlesLeitura",
  parameters: { layout: "fullscreen" },
  args: { obra: "amara", comAudio: false, itens: ITENS },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    itens: { control: false },
    extras: { control: false },
  },
  loaders: [async () => audioParado()],
  render: ({ obra, comAudio, ...args }) => (
    <ComNavegacao obra={OBRAS[obra]}>
      <div className="site-container py-10" data-slot="leitura-shell">
        <TextoAmostra slug={OBRAS[obra].slug} secoes={2} />
      </div>
      <ControlesLeitura obra={OBRAS[obra]} oferta={comAudio ? ofertaDe(OBRAS[obra]) : null} {...args} />
    </ComNavegacao>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

/** Sem narração publicada: o 1º controle mostra o estado "Áudio em breve" (mesmo lugar, mesmo tamanho). */
export const SemAudio: Story = {
  play: async ({ canvasElement }) => {
    const botao = within(canvasElement).getByRole("button", { name: /Áudio em breve/ })
    await expect(botao).toHaveAttribute("aria-disabled", "true")
  },
}
/** Com faixa publicada: "Ouvir" (1 toque, T4). */
export const ComAudio: Story = { args: { comAudio: true } }
/** Faixa desta página pausada: "Continuar", estado "Pausado" anunciado. */
export const Pausado: Story = {
  args: { comAudio: true },
  loaders: [async () => audioPausado()],
}
/** Livro, bíblia e mundo: a mesma caixa. */
export const Livro: Story = { args: { obra: "capitulo" } }
export const Biblia: Story = { args: { obra: "biblia" } }
export const Mundo: Story = { args: { obra: "mundo" } }
/** 390px. */
export const Celular: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }

/** "Aa" aberto: tamanho atual (anunciado) e as ações raras. A+ = 2º toque (T5). */
export const TamanhoAberto: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Tamanho da letra e outras ações" }))
    const mais = await screen.findByRole("button", { name: "Aumentar a letra" })
    await userEvent.click(mais)
    await waitFor(() => expect(screen.getByText("110%")).toBeInTheDocument())
  },
}

/** Sumário aberto (sheet): escolher uma seção = 2º toque (T7). Esc devolve o foco ao "Sumário". */
export const SumarioAberto: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: /Sumário/ }))
    await screen.findByRole("dialog")
  },
}
