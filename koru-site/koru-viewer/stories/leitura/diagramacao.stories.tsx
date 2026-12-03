import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { mdxComponents } from "@/components/koru/mdx-components"
import { CabecalhoLeitura, GRADE_LEITURA } from "@/components/leitura/cabecalho-leitura"
import { FimDeTexto } from "@/components/leitura/fim-de-texto"
import styles from "@/components/leitura/leitura.module.css"
import { ComNavegacao, OBRAS, type ChaveObra } from "./amostras"

/*
 * Página de leitura única (R6, TIP-05): o cabeçalho real (rótulo → h1 →
 * lede), o corpo MDX e o fim do texto na mesma coluna e no mesmo eixo, dentro
 * da mesma grade de uma coluna. Sem imagem acima do título, sem capitular;
 * a bíblia (tom técnico) tem tabela e lista alinhadas à coluna, a tabela
 * sangrando 8–12px num cartão arredondado. A LeituraShell é async (servidor)
 * e não roda aqui: esta story monta as mesmas peças.
 * R6, rodada 2: 3 degraus de ênfase na 1ª tela (h1; h2; rótulo, lede, corpo e
 * remissões no degrau do corpo, separados por cor); h1, lede e h2 seguem o
 * A−/A+; diagrama (```) sem quebra de linha, rolando dentro da região.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = mdxComponents as unknown as Record<string, React.ComponentType<any>>

function Prosa() {
  return (
    <C.wrapper>
      <C.p id="p-1">
        A luz desceu do teto do Akwu devagar, como sempre desce quando ninguém pede. Os Ariku tomaram o dourado e o
        espalharam de lado, rente ao chão, e o campo inteiro ficou da cor de uma coisa que ainda não aconteceu.
      </C.p>
      <C.p id="p-2">
        Temiku encostou a testa na pedra. Fria. A pedra lembrava de outra estação, e a lembrança subiu devagar pelos
        chifres até ficar presa atrás dos olhos.
      </C.p>
      <C.hr />
      <C.p id="p-3">O Bomi Veh pulsava lilás sob os cascos. Vivo. Processando.</C.p>
      <C.h2>I. A escuta</C.h2>
      <C.p id="p-4">
        (Ninguém tinha ensinado a ela que memória pesa. Ela soube pelo corpo, que endurecia um pouco a cada noite de luz
        baixa.)
      </C.p>
      <C.blockquote>
        <C.p id="p-5">Nada se apaga. Só muda de estado.</C.p>
      </C.blockquote>
      <C.h3>O que o Bomi Veh guarda</C.h3>
      <C.p id="p-6">
        Ela aproximou o focinho do chão e sentiu a frequência: azul-fria, fina, a mesma que corria nas veias dela desde
        o começo. Não era saudade. Era física.
      </C.p>
    </C.wrapper>
  )
}

const DIAGRAMA = [
  "AKWU (câmara fechada, teto luminoso)",
  "│",
  "└── IKWE (o continente habitado)",
  "    ├── BOMI-WEH ─────────── planícies abertas, sem dossel de Ariku",
  "    └── RIMBA NGOZI ──────── floresta sagrada, filtro de luz, arquivo vivo",
].join(String.fromCharCode(10))

function Tecnico() {
  return (
    <C.wrapper>
      <C.p id="p-1">
        O Bomi Veh tem cinco estados. Cada um responde à luz do teto do Akwu de um jeito; a tabela resume.
      </C.p>
      <C.h2>REGRA 01, Declare sua intenção antes de agir.</C.h2>
      <C.table>
        <C.thead>
          <C.tr>
            <C.th>Estado</C.th>
            <C.th>Cor</C.th>
            <C.th>Reversível</C.th>
          </C.tr>
        </C.thead>
        <C.tbody>
          <C.tr>
            <C.td>Vivo</C.td>
            <C.td>Lilás</C.td>
            <C.td>Sim</C.td>
          </C.tr>
          <C.tr>
            <C.td>Solidificado</C.td>
            <C.td>Denso, escuro</C.td>
            <C.td>Os Onkweri são este estado</C.td>
          </C.tr>
          <C.tr>
            <C.td>Preto</C.td>
            <C.td>Preto</C.td>
            <C.td>Não, sem intervenção</C.td>
          </C.tr>
        </C.tbody>
      </C.table>
      <C.h3>SISTEMA DE LUZ</C.h3>
      <C.ul>
        <C.li>Oru: teto dourado.</C.li>
        <C.li>Temu: teto lilás-frio.</C.li>
        <C.li>Luz Limiar: altera frequência, não ilumina.</C.li>
      </C.ul>
      <C.p id="p-2">→ Fonte canônica: bíblia, parte 05.</C.p>
      {/* Diagrama em texto (```): não quebra linha; rola dentro da região rotulada. */}
      <C.pre>
        <C.code>{DIAGRAMA}</C.code>
      </C.pre>
      <C.p id="p-3">
        O código em linha, como <C.code>Bomi Veh</C.code>, usa a letra de nota do token.
      </C.p>
    </C.wrapper>
  )
}

type Args = { obra: ChaveObra; titulo: string; lede?: string }

function Pagina({ obra, titulo, lede }: Args) {
  const o = OBRAS[obra]
  const prosa = o.tipo !== "biblia" && o.tipo !== "mundo"
  return (
    <ComNavegacao obra={o}>
      <article data-slot="leitura-shell" style={{ "--cor-obra": "var(--color-azulfrio)" } as React.CSSProperties}>
        <CabecalhoLeitura obra={o} titulo={titulo} lede={lede} />
        <div className={GRADE_LEITURA}>
          <div data-slot="leitura-corpo" data-prosa={prosa ? "" : undefined} className={`${styles.coluna} ${styles.corpo}`}>
            {prosa ? <Prosa /> : <Tecnico />}
          </div>
        </div>
        <FimDeTexto obra={o} />
      </article>
    </ComNavegacao>
  )
}

const meta = {
  title: "Leitura/Diagramacao",
  parameters: { layout: "fullscreen" },
  args: { obra: "amara", titulo: "Amara", lede: "O que fica quando a luz vai embora." },
  argTypes: { obra: { control: "select", options: Object.keys(OBRAS) } },
  render: (args) => (
    <div className="pb-24">
      <Pagina {...args} />
    </div>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Conto: Story = {}
export const Capitulo: Story = { args: { obra: "capitulo", titulo: "Manhãs", lede: undefined } }
export const Biblia: Story = {
  args: { obra: "biblia", titulo: "Física · A Natureza do Akwu", lede: undefined },
}
/** Títulos em CAIXA ALTA no arquivo aparecem em caixa de frase; "REGRA 01," vira a linha de apoio acima do título (degrau do corpo, cor de apoio). */
export const Mundo: Story = {
  args: { obra: "mundo", titulo: "Bíblia do Mundo", lede: "Como Korú funciona: a luz, a memória, os lugares, quem habita o Akwu e os acordos com o mundo." },
}
