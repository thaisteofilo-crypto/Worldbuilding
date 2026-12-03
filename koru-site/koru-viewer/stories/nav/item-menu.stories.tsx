import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ItemMenu } from "@/components/nav/item-menu"

/* Item do cabeçalho: no hover de mouse o rótulo inclina (skewX −8°) em 200ms ease-out; sob reduce não inclina.
 * Ativo (NAV-01, IDV-07): chip mist-100 com fio ink e rótulo em negrito 700. */

const meta = {
  title: "Nav/ItemMenu",
  component: ItemMenu,
  args: { href: "/mundo", ativo: false, children: "Bíblia" },
} satisfies Meta<typeof ItemMenu>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Ativo: Story = { args: { ativo: true } }
export const Linha: Story = {
  name: "As 3 portas",
  render: () => (
    <ul className="flex items-center gap-[23px]">
      <li>
        <ItemMenu href="/mundo" ativo>
          Bíblia
        </ItemMenu>
      </li>
      <li>
        <ItemMenu href="/contos/amara" ativo={false}>
          Contos
        </ItemMenu>
      </li>
      <li>
        <ItemMenu href="/livro/01" ativo={false}>
          Livro
        </ItemMenu>
      </li>
    </ul>
  ),
}
