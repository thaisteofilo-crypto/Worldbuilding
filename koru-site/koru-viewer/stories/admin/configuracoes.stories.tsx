import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, userEvent, within } from "storybook/test"

import { Configuracoes, type CampoConfig } from "@/components/admin/configuracoes"
import { comFetch } from "../busca/_fetch"
import { comToaster } from "./_amostras"

/*
 * Cada campo salva via /api/site-content ao sair: no Storybook o aviso mostra o erro.
 * A ajuda da senha da IA é humana (sem "sk-ant-") e o aviso não pede reinício (ADM-06).
 * 2026-11-04: um h2 só para leitor de tela antes do acordeão (h1 → h2 → h3,
 * A11Y-06) e o aviso de erro do salvamento traz "Tentar de novo" (HEU-01).
 */
const TITULO: CampoConfig = {
  chave: "site.titulo",
  rotulo: "Título do site",
  ajuda: "Aparece na aba do navegador e quando alguém compartilha um link.",
  valor: "Korú",
  linhas: 1,
  max: 60,
}

const ABERTURA: CampoConfig = {
  chave: "home.abertura",
  rotulo: "Frase de abertura",
  ajuda: "Fica embaixo do nome Korú, no topo da página inicial.",
  valor: "Um mundo onde a luz lembra.",
  linhas: 2,
  max: 140,
}

/* R6 rodada 2: só o que a home pública mostra (Personagens) e o rodapé. */
const CHAMADAS: CampoConfig[] = [
  { chave: "section.personagens.description", rotulo: "Frase da seção Personagens", ajuda: "Uma ou duas frases que apresentam as personagens, acima das fichas.", valor: "Os personagens são as ressonâncias do mundo." },
  { chave: "footer.copyright", rotulo: "Rodapé", ajuda: "A linha de direitos no fim de todas as páginas.", valor: "Escrito por Thais Teofilo.", linhas: 1, max: 80 },
]

const meta = {
  title: "Admin/Configuracoes",
  component: Configuracoes,
  decorators: [comToaster],
  args: {
    titulo: TITULO,
    abertura: ABERTURA,
    chamadas: CHAMADAS,
    perguntasLigadas: true,
    iaLigada: true,
    podeTrocarSenha: true,
  },
  argTypes: { abrir: { control: "inline-radio", options: ["abertura", "site", "perguntas"] } },
} satisfies Meta<typeof Configuracoes>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
/** A imagem do topo tem dono só nos Banners de Arquivo (ADM-01): aqui fica um link de texto. */
export const AberturaComLinkParaBanners: Story = { args: { abrir: "abertura" } }
/** Nome do site e rodapé. */
export const NomeERodapeAberto: Story = { args: { abrir: "site" } }
export const PerguntasLigadas: Story = { args: { abrir: "perguntas" } }
export const PerguntasPausadasSemIa: Story = {
  args: { abrir: "perguntas", perguntasLigadas: false, iaLigada: false },
}
export const SemPermissaoDeTrocarSenha: Story = { args: { abrir: "perguntas", podeTrocarSenha: false } }
/** HEU-01: o servidor recusa; o aviso de erro traz "Tentar de novo". */
export const SalvarFalhaTentarDeNovo: Story = {
  beforeEach: comFetch("erro"),
  play: async ({ canvasElement }) => {
    const campo = await within(canvasElement).findByLabelText("Título do site")
    await userEvent.type(campo, " · mundo")
    await userEvent.tab()
    await expect(await within(document.body).findByRole("button", { name: "Tentar de novo" })).toBeInTheDocument()
  },
}
