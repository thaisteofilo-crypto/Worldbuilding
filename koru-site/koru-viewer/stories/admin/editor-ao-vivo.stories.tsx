import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { EditorAoVivo, type SlotAoVivo } from "@/components/admin/editor-ao-vivo"
import { ComecePorAqui } from "@/components/home/comece-por-aqui"
import { Ilustracao } from "@/components/koru/ilustracao"
import { comToaster, imagemExemplo } from "./_amostras"

/*
 * Configurações como editor ao vivo (pedido da autora, 2026-11-04): o site
 * como a leitora vê (componentes reais, inert) e, sobre cada espaço de
 * imagem, só a pílula "Trocar imagem". Escolhido o arquivo: prévia no
 * próprio espaço, barra de envio real e um "Desfazer" discreto. Falha:
 * frase gentil no espaço + toast com "Tentar de novo". Depois de subir, um
 * painel pequeno traz a descrição (alt) opcional, "Desfazer" e "Pronto".
 * No app a prévia ocupa a largura da janela (`largo`); aqui, a moldura.
 * No app o envio é /api/admin/imagens; aqui as stories injetam `enviar`.
 */

/*
 * R6 rodada 2 (pedido de E3): a página de fundo é a abertura real da home
 * (ComecePorAqui: Bíblia → Contos → Livro), como em Site → Imagens → ver no
 * site. A pílula preta "Começar pela Bíblia" vira figura neutra dentro da
 * prévia (PAR-03): a única primária da tela é a troca de imagem.
 */
const SLOTS: SlotAoVivo[] = [
  { chave: "slot-inicio", titulo: "Abertura da página inicial", alvo: '[data-slot="ilustracao"][data-nome="inicio"]' },
  { chave: "slot-vazio", titulo: "Aviso de lista vazia", alvo: '[data-slot="ilustracao"][data-nome="vazio"]', alt: "" },
]

function Pagina() {
  return (
    <div className="pb-12">
      <section className="site-container pt-10">
        <p className="font-display text-hero font-extrabold [font-size:min(var(--text-hero),26vw)]">Korú</p>
        <ComecePorAqui
          bibliaHref="/mundo"
          primeiroConto={{ href: "/contos/amara", nome: "Amara" }}
          totalContos={9}
          livro={{ noAr: 4, total: 13, primeiro: { href: "/livro/01", titulo: "O que ela é" }, proximo: null }}
          ilustracao={<span aria-hidden="true" className="absolute inset-0 block bg-mist-100" />}
          className="mt-8"
        />
      </section>
      <div className="site-container mt-16">
        <Ilustracao nome="vazio" alt="" imagem={{ url: imagemExemplo("#b9a7d6", "#20323a"), alt: "", largura: 1600, altura: 600 }} className="max-w-[400px]" />
      </div>
    </div>
  )
}

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

const meta = {
  title: "Admin/EditorAoVivo",
  component: EditorAoVivo,
  decorators: [comToaster],
  parameters: { layout: "padded" },
  args: {
    slots: SLOTS,
    children: <Pagina />,
    // Sobe em ~2s com progresso e devolve a anterior para o Desfazer.
    enviar: async (_form: FormData, aoProgredir: (f: number) => void) => {
      for (let i = 1; i <= 10; i++) {
        await espera(200)
        aoProgredir(i / 10)
      }
      return { arquivada: "teste:anterior.jpg" }
    },
    restaurar: async () => undefined,
  },
} satisfies Meta<typeof EditorAoVivo>
export default meta
type Story = StoryObj<typeof meta>

/** Cada espaço de imagem ganha só a pílula "Trocar imagem" (≥44px, rótulo "Trocar imagem de <espaço>"). */
export const Padrao: Story = {}

/** Durante o envio: prévia já no lugar, botão ocupado e barra determinada. */
export const Subindo: Story = {
  args: {
    inicial: {
      "slot-inicio": { estado: { fase: "subindo", progresso: 0.45 }, previa: imagemExemplo("#e7c873", "#3d3a52") },
    },
  },
}

/** Depois de subir: a imagem nova no lugar e o painel com a descrição opcional, "Desfazer" e "Pronto". */
export const Trocada: Story = {
  args: {
    inicial: {
      "slot-vazio": { estado: { fase: "trocada", arquivada: "teste:anterior.jpg" }, previa: imagemExemplo("#0b717f", "#091717") },
    },
  },
}

/** Sem servidor (Supabase fora): frase gentil no espaço, a imagem de antes continua; o toast traz "Tentar de novo". */
export const Erro: Story = {
  args: {
    enviar: async () => {
      await espera(400)
      throw new Error("As imagens ainda não estão ligadas no servidor. Tente de novo mais tarde.")
    },
    inicial: {
      "slot-vazio": { estado: { fase: "erro", mensagem: "As imagens ainda não estão ligadas no servidor." } },
    },
  },
}

/** Largura total, como na página de Configurações: faixa reta, só fios em cima e embaixo. */
export const Largo: Story = { args: { largo: true }, parameters: { layout: "fullscreen" } }
