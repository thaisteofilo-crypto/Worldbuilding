import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PecaInstagram } from "@/components/social/peca-instagram"
import { CopiarSubstack } from "@/components/social/copiar-substack"

/*
 * R6 · ADM-14 / A3: a peça da obra já gerada, "Baixar imagem e copiar
 * legenda" (a única ação primária), os 3 tamanhos explicados, a rede do link
 * com o endereço curto e a etiqueta explicada, e "Copiar para o Substack".
 * No Storybook a rota /og do Next não existe: a prévia usa uma imagem de
 * public/ (`previa`), sem 404 (BP-02). O download só acontece no site.
 */
const PREVIA = "/grafismos/grao.png"

const meta = {
  title: "Social/PecaInstagram",
  component: PecaInstagram,
  args: {
    chave: "contos/amara",
    href: "/contos/amara",
    titulo: "A graça de receber o que ninguém ensinou",
    frase: "Amara havia encostado a testa naquele tronco mais vezes do que havia contado.",
    alt: "Peça do conto Amara: capa granulada com o título e a frase do texto.",
    base: "https://koru.example",
    previa: PREVIA,
  },
} satisfies Meta<typeof PecaInstagram>
export default meta
type Story = StoryObj<typeof meta>

export const Conto: Story = {}
export const SemFrase: Story = { args: { frase: null } }
export const Substack: Story = {
  render: () => (
    <CopiarSubstack
      chave="contos/amara"
      href="/contos/amara"
      titulo="Conto: Amara"
      subtitulo="Korú, A graça de receber o que ninguém ensinou"
      html="<p>Amara havia encostado a testa naquele tronco.</p>"
      texto="Amara havia encostado a testa naquele tronco."
      base="https://koru.example"
    />
  ),
}
