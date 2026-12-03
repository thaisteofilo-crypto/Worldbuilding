import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { LevarSubstack } from "@/components/admin/levar-substack"
import { comToaster } from "./_amostras"

/*
 * "Levar para o Substack" (R6: FLX-02), na aba Divulgar do texto e no passo
 * depois de "Publicar agora". O link no fim do texto é o MESMO de Conexões
 * (utm_source=substack, utm_medium=newsletter, utm_content=substack).
 * Com o endereço do Substack (Conexões): copia e abre o Substack. Sem ele:
 * só copia, e uma frase diz que o endereço se informa em Conexões.
 */
const meta = {
  title: "Admin/LevarSubstack",
  component: LevarSubstack,
  decorators: [comToaster, (Story) => <div style={{ padding: 16, maxWidth: 640 }}><Story /></div>],
  args: {
    slug: "contos/amara",
    href: "/contos/amara",
    titulo: "Amara, o azul que ficou",
    corpo: "A luz desceu do teto do Akwu devagar.\n\nTemiku encostou a testa na pedra.",
  },
} satisfies Meta<typeof LevarSubstack>
export default meta
type Story = StoryObj<typeof meta>

/** Endereço informado em Conexões: "Copiar texto e abrir o Substack". */
export const ComEndereco: Story = { args: { endereco: "https://koru.substack.com" } }
/** Sem endereço: "Copiar texto para o Substack" e a frase dizendo que o endereço vai em Conexões (no menu). */
export const SemEndereco: Story = { args: { endereco: null } }
/** Dentro do painel de publicar (título h3). */
export const NoPassoDePublicar: Story = { args: { endereco: "https://koru.substack.com", nivel: 3 } }
