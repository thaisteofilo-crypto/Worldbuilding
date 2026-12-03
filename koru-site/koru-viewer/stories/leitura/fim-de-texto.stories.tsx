import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { FimDeTexto } from "@/components/leitura/fim-de-texto"
import type { Obra } from "@/lib/contracts"
import { CATALOGO } from "@/lib/navigation"
import { OBRAS, type ChaveObra } from "./amostras"

type Args = Omit<React.ComponentProps<typeof FimDeTexto>, "obra"> & { obra: ChaveObra }

/*
 * Fim do texto único (R6): frase em lede, a pílula "Próximo: [título]" na
 * ordem Bíblia → contos → livro (proximoPasso), o convite do Substack (só com
 * link configurado, com o texto do momento) e "Voltar". Obra fora do ar vira
 * "em breve", sem link (FLX-01).
 */
const meta = {
  title: "Leitura/FimDeTexto",
  parameters: { layout: "fullscreen" },
  args: { obra: "capitulo" },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    publicados: { control: false },
  },
  render: ({ obra, ...args }) => (
    <div className="pb-10">
      <FimDeTexto obra={OBRAS[obra]} {...args} />
    </div>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

const BIBLIA = CATALOGO.biblia.map((o) => o.slug)
const CONTOS = CATALOGO.contos.map((o) => o.slug)
const ULTIMA_PARTE = CATALOGO.biblia[CATALOGO.biblia.length - 1]
const ULTIMO_CONTO = CATALOGO.contos[CATALOGO.contos.length - 1]

export const Capitulo: Story = {}
export const Conto: Story = { args: { obra: "amara" } }
/** Fim do livro (HEU-13): o caminho continua nos contos, nunca acaba só em "Voltar". */
export const Epilogo: Story = { args: { obra: "epilogo", substack: "https://exemplo.substack.com" } }
export const ParteDaBiblia: Story = {
  args: { obra: "biblia", voltar: { href: "/mundo#biblia", rotulo: "Ver todas as partes da Bíblia" } },
}
/** O Mundo leva à 1ª parte da Bíblia. */
export const Mundo: Story = { args: { obra: "mundo" } }
/** Livro em andamento: o próximo capítulo ainda não saiu (sem data inventada) e o Substack avisa. */
export const LivroEmAndamento: Story = {
  args: { obra: "capitulo", publicados: new Set(["livro/01", "livro/02"]), substack: "https://exemplo.substack.com" },
}
/** Com o link do Substack configurado (admin ou NEXT_PUBLIC_KORU_SUBSTACK_URL). */
export const ComSubstack: Story = { args: { obra: "amara", substack: "https://exemplo.substack.com" } }
export const FraseCustomizada: Story = {
  args: { obra: "amara", frase: "O azul-frio ficou. Ela não." },
}

/*
 * Lançamento em etapas (FLX-01): obra fora do ar nunca vira link. Todos os
 * cenários no teste scripts/r6/teste-proximo-passo.mts.
 */
const fimDe = (obra: Obra, { publicados, substack, frase, voltar }: Args) => (
  <div className="pb-10">
    <FimDeTexto obra={obra} publicados={publicados} substack={substack} frase={frase} voltar={voltar} />
  </div>
)
/** Fase 1, só a Bíblia no ar: o fim da última parte avisa que os contos vêm depois, sem link. */
export const FimDaBibliaSemContos: Story = {
  args: { publicados: new Set(BIBLIA), substack: "https://exemplo.substack.com" },
  render: (args) => fimDe(ULTIMA_PARTE, args),
}
/** Fase 2, Bíblia + contos: o fim da Bíblia leva ao 1º conto. */
export const FimDaBiblia: Story = {
  args: { publicados: new Set([...BIBLIA, ...CONTOS.slice(0, 3)]) },
  render: (args) => fimDe(ULTIMA_PARTE, args),
}
/** Fase 2, último conto sem o livro no ar: "o livro começa depois dos contos", sem link. */
export const UltimoContoSemLivro: Story = {
  args: { publicados: new Set([...BIBLIA, ...CONTOS]), substack: "https://exemplo.substack.com" },
  render: (args) => fimDe(ULTIMO_CONTO, args),
}
/** Fase 3, capítulo 1 no ar: o último conto leva ao livro. */
export const UltimoContoComLivro: Story = {
  args: { publicados: new Set([...BIBLIA, ...CONTOS, "livro/01"]) },
  render: (args) => fimDe(ULTIMO_CONTO, args),
}
/** Conto no ar com o seguinte ainda não publicado. */
export const ProximoContoNaoSaiu: Story = {
  args: { obra: "amara", publicados: new Set([...BIBLIA, "contos/amara"]) },
}
