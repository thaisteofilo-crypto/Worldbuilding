import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ConviteSubstack } from "@/components/ui/convite-substack"

/*
 * R6 (FLX-02): convite do Substack. "faixa" na home e no fim de texto,
 * "linha" no livro em andamento. Sem endereço configurado não desenha nada.
 */
const meta = {
  title: "UI/ConviteSubstack",
  component: ConviteSubstack,
  args: { href: "https://exemplo.substack.com/" },
  decorators: [(Story) => <div className="max-w-3xl p-6">{Story()}</div>],
} satisfies Meta<typeof ConviteSubstack>
export default meta
type Story = StoryObj<typeof meta>

export const Faixa: Story = {}
export const Linha: Story = {
  args: { forma: "linha", texto: "Os próximos capítulos chegam no seu e-mail assim que saem.", acao: "Receber os capítulos" },
}
export const SemLink: Story = { name: "Sem link configurado (nada aparece)", args: { href: null } }
