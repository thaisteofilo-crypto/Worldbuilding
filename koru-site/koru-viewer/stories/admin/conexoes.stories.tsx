import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CanaisConexao, canaisConexao } from "@/components/admin/conexoes"
import { EnderecoCanal } from "@/components/admin/conexoes-endereco"
import { TrocarObra } from "@/components/admin/conexoes-trocar-obra"
import { comToaster } from "./_amostras"

/*
 * R6 · ADM-14: estado dos canais (Ligado / Não ligado / Manual), passo a
 * passo e o que seria preciso para a parte automática (que não existe hoje).
 * O estado é texto de 16px (não selo de 13px, HIE-01). "Trocar de obra"
 * substitui a antiga lista "Escolher outra obra" (ADM-11, HIE-02).
 */
async function salvarFalso(_canal: "instagram" | "substack", v: string) {
  return { ok: true as const, valor: v.trim() || null }
}

const meta = {
  title: "Admin/Conexoes/Canais",
  component: CanaisConexao,
  decorators: [comToaster],
  args: { canais: canaisConexao({ instagramUrl: null, substackUrl: null }) },
} satisfies Meta<typeof CanaisConexao>
export default meta
type Story = StoryObj<typeof meta>

export const SemEnderecos: Story = {}
export const ComEnderecos: Story = {
  args: {
    canais: canaisConexao({ instagramUrl: "https://www.instagram.com/koru", substackUrl: "https://koru.substack.com" }).map((c) =>
      c.id === "substack"
        ? { ...c, campo: <EnderecoCanal canal="substack" valor="https://koru.substack.com" origem="admin" salvar={salvarFalso} /> }
        : c
    ),
  },
}
export const TrocarDeObra: Story = {
  render: () => (
    <TrocarObra
      atual="contos/amara"
      obras={[
        { slug: "biblia/manifesto", titulo: "Manifesto" },
        { slug: "biblia/parte-00", titulo: "Introdução · A Língua de Korú" },
        { slug: "contos/temiku", titulo: "Temiku · Conto de Origem" },
        { slug: "contos/amara", titulo: "Amara · Conto de Origem" },
        { slug: "livro/01", titulo: "O que ela é" },
      ]}
    />
  ),
}
export const CampoDeEndereco: Story = {
  render: () => <EnderecoCanal canal="instagram" valor={null} origem={null} salvar={salvarFalso} />,
}
