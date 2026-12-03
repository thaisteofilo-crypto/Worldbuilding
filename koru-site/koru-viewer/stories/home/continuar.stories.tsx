import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Continuar } from "@/components/home/continuar"
import { CATALOGO } from "@/lib/navigation"

/*
 * Botão da home que retoma a leitura: sem progresso salvo, leva à obra
 * padrão ("Ler"); com progresso no aparelho ou na conta, vira "Continuar".
 * IDV-04: fora do slide da vez fica secundário (1 pílula preta por tela).
 * 2026-11-04 (rodada 4, F2): no site, o script anterior à 1ª pintura do
 * HeroCarrossel troca a classe deste link (sage ↔ preta) antes da
 * hidratação; por isso o link tem suppressHydrationWarning. Aqui as duas
 * variantes aparecem pelas props.
 */
const meta = {
  title: "Home/Continuar",
  component: Continuar,
  args: { padrao: CATALOGO.livro[0] },
} satisfies Meta<typeof Continuar>
export default meta
type Story = StoryObj<typeof meta>

export const SemProgresso: Story = {}
export const Secundario: Story = { args: { secundario: true } }
