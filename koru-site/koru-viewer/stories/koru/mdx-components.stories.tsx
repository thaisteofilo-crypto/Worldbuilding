import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { mdxComponents } from "@/components/koru/mdx-components"
import leitura from "@/components/leitura/leitura.module.css"

/* O mapa MDX da leitura, renderizado à mão (sem compilar MDX). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = mdxComponents as unknown as Record<string, React.ComponentType<any>>

function Texto() {
  return (
    // Mesma coluna da leitura (DIAG-01): títulos, citação, quebra de cena e tabela vêm de leitura.module.css.
    <div data-slot="leitura-corpo" className={`${leitura.coluna} ${leitura.corpo} py-10`}>
      <C.wrapper>
        <C.h2>Capítulo I · O teto lilás</C.h2>
        <C.p>
          A luz descia do teto do Akwu e os Ariku a espalhavam para os lados. Temiku encostou a testa no{" "}
          <C.GlossarioTermo termo="Akwu">Akwu</C.GlossarioTermo> e esperou.
        </C.p>
        <C.p>
          <C.strong>O campo.</C.strong> <C.em>O céu.</C.em> O Bomi Veh ainda lilás.
        </C.p>
        <C.blockquote>
          <C.p>Nada se apaga. Só muda de estado.</C.p>
        </C.blockquote>
        <C.hr />
        <C.h3>Estados do Bomi Veh</C.h3>
        <C.ul>
          <C.li>Vivo</C.li>
          <C.li>Solidificado</C.li>
          <C.li>Azul-frio</C.li>
        </C.ul>
        <C.table>
          <C.thead>
            <C.tr>
              <C.th>Estado</C.th>
              <C.th>Cor</C.th>
            </C.tr>
          </C.thead>
          <C.tbody>
            <C.tr>
              <C.td>Vivo</C.td>
              <C.td>Lilás</C.td>
            </C.tr>
            <C.tr>
              <C.td>Azul-frio</C.td>
              <C.td>Único caso: Amara</C.td>
            </C.tr>
          </C.tbody>
        </C.table>
        <C.p>→ Fonte canônica: bíblia, parte 05.</C.p>
        <C.p>
          Veja <C.a href="/mundo">o Mundo</C.a> e o código <C.code>Ngurui</C.code>.
        </C.p>
      </C.wrapper>
    </div>
  )
}

const meta = {
  title: "Koru/MDXComponents",
  render: () => <Texto />,
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Leitura: Story = {}
