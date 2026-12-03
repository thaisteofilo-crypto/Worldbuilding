import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react"

import { SectionHeader } from "@/components/koru/section-header"

/* Fio de 1px embaixo; ações à direita. Título e ações quebram de linha com
 * texto a 200% (MOB-01). Setas na secundária sage (IDV-04). */

const meta = {
  title: "Koru/SectionHeader",
  component: SectionHeader,
  args: { titulo: "Biblioteca", tamanho: "grande", nivel: 2 },
  argTypes: {
    tamanho: { control: "inline-radio", options: ["pequeno", "grande"] },
    nivel: { control: "inline-radio", options: [1, 2, 3] },
  },
} satisfies Meta<typeof SectionHeader>
export default meta
type Story = StoryObj<typeof meta>

// Mesmas classes da Seta de components/home/carrossel.tsx (não exportada): press + hover em
// transição suave (.press em app/globals.css: escala em ease-out, cor em ease, 150ms). Se a origem mudar, atualize aqui.
const seta =
  "press inline-flex size-11 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200 disabled:cursor-default disabled:border-dashed disabled:hover:bg-mist-100"

export const Grande: Story = {}
export const Pequeno: Story = { args: { tamanho: "pequeno", titulo: "Sumário" } }
export const ComAcoes: Story = {
  args: {
    tamanho: "pequeno",
    titulo: "Comece por aqui",
    acoesMobile: true,
    acoes: (
      <>
        <button type="button" className={seta} aria-label="Anteriores" disabled>
          <ArrowLeftIcon aria-hidden="true" className="size-5" />
        </button>
        <button type="button" className={seta} aria-label="Próximos">
          <ArrowRightIcon aria-hidden="true" className="size-5" />
        </button>
      </>
    ),
  },
}
