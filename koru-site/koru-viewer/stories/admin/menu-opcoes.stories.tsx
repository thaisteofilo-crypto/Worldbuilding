import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ArchiveIcon, CalendarBlankIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react"

import { EscolhaMenu, ItemMenu, MenuOpcoes, SeparadorMenu } from "@/components/admin/menu-opcoes"

/*
 * Menu "Opções" do admin (UX-01, MOV-02): círculo de 44px; o painel cresce
 * a partir do gatilho (transform-origin), entra em 200ms ease-out e sai em
 * 150ms. A ação destrutiva fica por último, depois do separador.
 */
const meta = {
  title: "Admin/MenuOpcoes",
  component: MenuOpcoes,
  parameters: { layout: "centered" },
  args: {
    rotulo: "Opções: Amara, o azul que ficou",
    children: (
      <>
        <ItemMenu>
          <PaperPlaneTiltIcon size={18} aria-hidden="true" /> Publicar agora
        </ItemMenu>
        <ItemMenu>
          <CalendarBlankIcon size={18} aria-hidden="true" /> Agendar
        </ItemMenu>
        <SeparadorMenu />
        <ItemMenu>
          <ArchiveIcon size={18} aria-hidden="true" /> Arquivar
        </ItemMenu>
      </>
    ),
  },
} satisfies Meta<typeof MenuOpcoes>
export default meta
type Story = StoryObj<typeof meta>

export const Linha: Story = {}
export const ComEscolha: Story = {
  args: {
    rotulo: "Mais ferramentas",
    children: (
      <EscolhaMenu
        rotulo="Alinhamento"
        valor="left"
        aoEscolher={() => {}}
        opcoes={[
          { valor: "left", rotulo: "À esquerda" },
          { valor: "center", rotulo: "Centralizado" },
          { valor: "right", rotulo: "À direita" },
          { valor: "justify", rotulo: "Justificado" },
        ]}
      />
    ),
  },
}

/* IDV-03: item desabilitado com dois sinais além da cor: texto riscado e cursor; o destaque é o contorno de foco (2px ink). */
export const ComItemDesabilitado: Story = {
  args: {
    children: (
      <>
        <ItemMenu>
          <PaperPlaneTiltIcon size={18} aria-hidden="true" /> Publicar agora
        </ItemMenu>
        <ItemMenu disabled>
          <CalendarBlankIcon size={18} aria-hidden="true" /> Agendar
        </ItemMenu>
      </>
    ),
  },
}
