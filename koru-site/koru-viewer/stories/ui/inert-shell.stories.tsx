import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { InertShell } from "@/components/ui/inert-shell"
import { Skeleton } from "@/components/ui/skeleton"

/*
 * Casca inerte para esqueletos: aria-busy sempre; button e a perdem
 * foco, href e eventos. Aqui o botão e o link não respondem a Tab nem a
 * clique; a tabela vem dentro de role="status".
 */
const meta = {
  title: "UI/InertShell",
  component: InertShell,
} satisfies Meta<typeof InertShell>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <InertShell className="flex w-72 flex-col gap-2 rounded-md border border-mist-200 p-4">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-full" />
    </InertShell>
  ),
}

export const Botao: Story = {
  render: () => (
    <InertShell as="button" className="h-12 w-40 rounded-full border border-ink bg-mist-100" {...({ onClick: () => alert("não deveria disparar") } as object)}>
      Enviar
    </InertShell>
  ),
}

export const Link: Story = {
  render: () => (
    <InertShell as="a" className="inline-flex h-12 w-40 items-center justify-center rounded-full border border-ink bg-mist-100">
      Ler o conto
    </InertShell>
  ),
}

export const Tabela: Story = {
  render: () => (
    <InertShell as="table" className="w-72">
      <tbody>
        <tr>
          <td className="p-2">
            <Skeleton className="h-4 w-full" />
          </td>
        </tr>
        <tr>
          <td className="p-2">
            <Skeleton className="h-4 w-3/4" />
          </td>
        </tr>
      </tbody>
    </InertShell>
  ),
}
