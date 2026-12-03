import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CharacterDot } from "@/components/koru/character-dot"
import { CORES_PERSONAGEM, characterOrder } from "@/lib/characters"

const meta = {
  title: "Koru/CharacterDot",
  component: CharacterDot,
  args: { label: "Amara", personagem: "amara", tamanho: "md", mostrarNome: true, decorativa: false },
  argTypes: {
    personagem: { control: "select", options: characterOrder },
    tamanho: { control: "inline-radio", options: ["sm", "md"] },
  },
} satisfies Meta<typeof CharacterDot>
export default meta
type Story = StoryObj<typeof meta>

export const ComNome: Story = {}
export const SoBolinha: Story = { args: { mostrarNome: false } }
export const Pequena: Story = { args: { tamanho: "sm" } }
export const CorExplicita: Story = { args: { personagem: undefined, cor: "var(--color-bomi)", label: "Bomi Veh" } }
export const TodosPersonagens: Story = {
  render: () => (
    <ul className="flex flex-col gap-2 text-ui">
      {characterOrder.map((slug) => (
        <li key={slug}>
          <CharacterDot personagem={slug} label={CORES_PERSONAGEM[slug].rotulo} mostrarNome />
        </li>
      ))}
    </ul>
  ),
}
