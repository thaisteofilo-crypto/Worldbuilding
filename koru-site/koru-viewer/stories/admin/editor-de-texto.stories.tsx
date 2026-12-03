import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, userEvent, waitFor, within } from "storybook/test"

import { EditorDeTexto } from "@/components/admin/docs-editor/editor-de-texto"
import { CORPO_MD, semAcao } from "./_amostras"

/*
 * Editor de textos (ADM-05, revisão 2026-11 "escrever de verdade"), no modo
 * embutido da página do documento: o texto chega por `inicial` e cada
 * gravação sai por `onSalvar` (no-op aqui).
 * - Coluna larga (36em: ~900px a 25px, ~70 caracteres) com a letra da leitura.
 * - Barra pílula presa no alto (some ao digitar, volta ao mexer o mouse);
 *   no celular, linha na base acima do teclado; barra na seleção no desktop.
 * - Markdown ao digitar (## , ### , > , - , ---), atalhos (Ctrl+B, Ctrl+K,
 *   Ctrl+Alt+2/3, Ctrl+Shift+F foco, Ctrl+Shift+Enter quebra de cena).
 * - Canto com palavras · minutos · "Salvo há 3 s"; "Salvo" abre o histórico.
 * - Modo foco (só o texto, Esc sai) e prévia com a coluna exata da leitura.
 * - Sem rede: guarda neste aparelho e tenta de novo a cada 10 s.
 * R6 rodada 2 (PAR-03, RESP-02, UI-02, A11Y-12, HIE-01): a barra tem as
 * mesmas 6 ações + "Mais ferramentas" em qualquer largura (Button segmentado,
 * 44px) e aparece quando se entra no texto; Esc no menu devolve o foco ao
 * gatilho; os títulos do markdown descem um nível no DOM (data-nivel).
 */
const meta = {
  title: "Admin/EditorDeTexto",
  component: EditorDeTexto,
  parameters: { layout: "padded" },
  args: {
    caminho: "storybook/conto-amara.md",
    rotulo: "Amara, o azul que ficou",
    inicial: CORPO_MD,
    onSalvar: semAcao as (raw: string) => Promise<boolean | "local">,
    hrefLeitura: "/contos/amara",
  },
} satisfies Meta<typeof EditorDeTexto>
export default meta
type Story = StoryObj<typeof meta>

type ComEditor = HTMLElement & { editor?: { chain: () => { focus: (p: "end") => { insertContent: (t: string) => { run: () => boolean } } } } }

/** Escreve no fim do texto pelo próprio editor (o Tiptap pendura o editor no DOM): dispara o autosave (1,2 s). */
async function escrever(canvasElement: HTMLElement, texto = " Fria.") {
  const pm = await waitFor(() => {
    const el = canvasElement.querySelector<ComEditor>(".ProseMirror")
    if (!el?.editor || canvasElement.querySelector("[data-estado=carregando]")) throw new Error("editor ainda abrindo")
    return el
  })
  pm.editor!.chain().focus("end").insertContent(texto).run()
}

export const ComTexto: Story = {}
export const Vazio: Story = { args: { caminho: "storybook/vazio.md", rotulo: "Sem título", inicial: "" } }

/** Só o texto, em tela cheia; o círculo no canto (ou Esc) sai. */
export const ModoFoco: Story = { args: { modoInicial: "foco" } }

/** Como a leitora vê: coluna e letra da leitura, sem edição. */
export const Previa: Story = { args: { modoInicial: "previa" } }

/** A gravação demora: o canto mostra "Salvando…". */
export const Salvando: Story = {
  args: { caminho: "storybook/salvando.md", onSalvar: () => new Promise<boolean>(() => {}) },
  play: async ({ canvasElement }) => {
    await escrever(canvasElement)
    const tela = within(canvasElement)
    await waitFor(() => expect(tela.getAllByText(/Salvando…/).length).toBeGreaterThan(0), { timeout: 4000 })
  },
}

/** Sem rede: o texto fica neste aparelho e o editor tenta de novo sozinho. */
export const SalvarFalha: Story = {
  args: { caminho: "storybook/falha.md", onSalvar: async () => false },
  play: async ({ canvasElement }) => {
    await escrever(canvasElement)
    const tela = within(canvasElement)
    await waitFor(() => expect(tela.getAllByText(/neste aparelho|No aparelho/).length).toBeGreaterThan(0), { timeout: 4000 })
  },
}

/** Texto novo sem título: guardado no aparelho até ganhar um título. */
export const SemTituloAinda: Story = {
  args: { caminho: "storybook/novo.md", rotulo: "", inicial: "", onSalvar: async () => "local" as const },
  play: async ({ canvasElement }) => {
    await escrever(canvasElement, "Temiku encostou a testa na pedra.")
    const tela = within(canvasElement)
    await waitFor(() => expect(tela.getAllByText(/título/).length).toBeGreaterThan(0), { timeout: 4000 })
  },
}

/** ADM-05: "Salvo" abre o histórico (Salvo → Restaurar esta versão = 2 toques). */
export const SalvoAbreHistorico: Story = {
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    await userEvent.click(await tela.findByTitle("Ver histórico de versões", {}, { timeout: 15000 }))
    await expect(await tela.findByText("Histórico de versões")).toBeInTheDocument()
  },
}

/** EDT-01: numa linha vazia (desktop), um "+" na margem abre título, lista, citação, cena e imagem. */
export const MaisNaLinhaVazia: Story = {
  play: async ({ canvasElement }) => {
    await escrever(canvasElement, "")
    await userEvent.keyboard("{Enter}")
    const corpo = within(canvasElement.ownerDocument.body)
    await userEvent.click(await corpo.findByRole("button", { name: "Inserir na linha" }, { timeout: 15000 }))
    await expect(await corpo.findByRole("toolbar", { name: "Inserir na linha" })).toBeInTheDocument()
  },
}

/** PAR-03: ao abrir, só o texto; entrou no texto, a barra de formatação aparece (6 ações + Mais). */
export const BarraAoEntrarNoTexto: Story = {
  play: async ({ canvasElement }) => {
    await escrever(canvasElement, "")
    const corpo = within(canvasElement.ownerDocument.body)
    const barra = await corpo.findByRole("toolbar", { name: "Formatação" }, { timeout: 15000 })
    await expect(within(barra).getAllByRole("button")).toHaveLength(7)
  },
}

/** A11Y-12: Esc no "Mais ferramentas" fecha o menu e devolve o foco ao gatilho. */
export const MaisFerramentasEscDevolveFoco: Story = {
  play: async ({ canvasElement }) => {
    await escrever(canvasElement, "")
    const corpo = within(canvasElement.ownerDocument.body)
    const barra = await corpo.findByRole("toolbar", { name: "Formatação" }, { timeout: 15000 })
    const gatilho = within(barra).getByRole("button", { name: "Mais ferramentas" })
    gatilho.focus()
    await userEvent.keyboard("{Enter}")
    await corpo.findByRole("menu")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(canvasElement.ownerDocument.activeElement).toBe(gatilho))
  },
}
