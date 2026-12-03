import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { criarBibliaMdx } from "@/components/lore/biblia-mdx"

/*
 * Peças do MDX da bíblia (criarBibliaMdx): tabela rolável rotulada como
 * region, cabeçalho com fio de 2px e GlossarioTermo. Valores da parte 03.
 */
type Peca = React.ComponentType<{ children?: React.ReactNode }>

const ESTADOS: [string, string, string][] = [
  ["Vivo", "Lilás, processando", "Memória em trânsito, ciclo aberto"],
  ["Solidificado", "Denso, escuro", "Os Onkweri são este estado"],
  ["Preto", "Sem fosforescência", "Ubomi-chi mortos; irreversível sem intervenção"],
  ["Cinza permanente", "Opaco", "Jobi-Koro: violação do ciclo"],
  ["Azul-frio", "Frio, sem eco", "Único caso: a dissolução de Amara"],
]

function TabelaBiblia({ comTermo }: { comTermo: boolean }) {
  const c = React.useMemo(() => criarBibliaMdx(), [])
  const Table = c.table as Peca
  const Thead = c.thead as Peca
  const Tbody = c.tbody as Peca
  const Tr = c.tr as Peca
  const Th = c.th as Peca
  const Td = c.td as Peca
  const Termo = c.GlossarioTermo as React.ComponentType<{ termo: string; children: React.ReactNode }>
  return (
    <div className="max-w-3xl font-serif text-read">
      <p>
        O {comTermo ? <Termo termo="Bomi Veh">Bomi Veh</Termo> : "Bomi Veh"} passa por cinco estados documentados.
      </p>
      <Table>
        <Thead>
          <Tr>
            <Th>Estado</Th>
            <Th>Aparência</Th>
            <Th>O que significa</Th>
          </Tr>
        </Thead>
        <Tbody>
          {ESTADOS.map(([estado, aparencia, sentido]) => (
            <Tr key={estado}>
              <Td>{estado}</Td>
              <Td>{aparencia}</Td>
              <Td>{sentido}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </div>
  )
}

const meta = {
  title: "Lore/BibliaMdx",
  component: TabelaBiblia,
  args: { comTermo: true },
} satisfies Meta<typeof TabelaBiblia>
export default meta
type Story = StoryObj<typeof meta>

export const TabelaDeEstados: Story = {}
