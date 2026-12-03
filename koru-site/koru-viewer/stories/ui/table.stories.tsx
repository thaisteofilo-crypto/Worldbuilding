import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, within } from "storybook/test"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const ESTADOS = [
  ["Vivo", "Lilás", "Processando memória"],
  ["Solidificado", "Denso, escuro", "Os Onkweri são este estado"],
  ["Preto", "Preto", "Ubomi-chi mortos"],
  ["Cinza permanente", "Cinza", "Jobi-Koro"],
  ["Azul-frio", "Azul-frio", "Dissolução de Amara"],
]

const meta = {
  title: "UI/Table",
  component: Table,
  args: { rotulo: "Estados do Bomi Veh" },
  render: (args) => (
    <Table {...args}>
      <TableHeader>
        <TableRow>
          <TableHead>Estado</TableHead>
          <TableHead>Cor</TableHead>
          <TableHead>Nota</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ESTADOS.map(([e, c, n]) => (
          <TableRow key={e}>
            <TableCell>{e}</TableCell>
            <TableCell>{c}</TableCell>
            <TableCell>{n}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>
export default meta
type Story = StoryObj<typeof meta>

/* Sem fundo de hover na linha: com border-collapse a célula não arredonda,
   e a faixa sairia reta (FORM-02). Fio de 1px separa as linhas. */
export const Padrao: Story = {
  play: async ({ canvasElement }) => {
    // A região rolável entra no Tab e mostra o contorno de foco (A11Y-04).
    await userEvent.tab()
    await expect(within(canvasElement).getByRole("region", { name: "Estados do Bomi Veh" })).toHaveFocus()
  },
}

/* Legenda (nome da tabela para leitor de tela), cabeçalho de linha
   (scope="row"), linha selecionada em negrito e rodapé com total sob fio
   de 2px. */
export const Completa: Story = {
  render: (args) => (
    <Table {...args}>
      <TableCaption>Os cinco estados do Bomi Veh.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Estado</TableHead>
          <TableHead>Cor</TableHead>
          <TableHead className="text-right">Casos</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ESTADOS.map(([e, c], i) => (
          <TableRow key={e} data-state={i === 1 ? "selected" : undefined}>
            <TableHead scope="row">{e}</TableHead>
            <TableCell>{c}</TableCell>
            <TableCell className="text-right tabular-nums">{i === 4 ? 1 : "—"}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead scope="row" colSpan={2}>
            Documentados
          </TableHead>
          <TableCell className="text-right tabular-nums">1</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    await expect(tela.getByRole("table", { name: "Os cinco estados do Bomi Veh." })).toBeInTheDocument()
    await expect(tela.getByRole("rowheader", { name: "Vivo" })).toBeInTheDocument()
  },
}

/* Caixa estreita (320px): a tabela rola dentro da região, nunca a página (MOB-01). */
export const Estreita: Story = {
  render: (args) => (
    <div className="w-[320px]">
      <Table {...args}>
        <TableHeader>
          <TableRow>
            <TableHead>Estado</TableHead>
            <TableHead>Cor</TableHead>
            <TableHead>Nota</TableHead>
            <TableHead>Desde</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ESTADOS.map(([e, c, n]) => (
            <TableRow key={e}>
              <TableCell>{e}</TableCell>
              <TableCell>{c}</TableCell>
              <TableCell className="min-w-48">{n}</TableCell>
              <TableCell>Primeira era</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const regiao = within(canvasElement).getByRole("region", { name: "Estados do Bomi Veh" })
    await expect(regiao.scrollWidth).toBeGreaterThan(regiao.clientWidth)
  },
}

/* `size="compacto"` aperta o respiro vertical das células (14px para 8px). */
export const Compacta: Story = { args: { size: "compacto" } }
