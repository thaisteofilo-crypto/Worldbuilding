import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CommentArea } from "@/components/ui/comment-area"

/*
 * Área de comentário: Ctrl/Cmd + Enter envia. Campo de papel com fio de
 * tinta; foco com contorno de 2px; desabilitado com fio tracejado.
 */
const meta = {
  title: "UI/CommentArea",
  component: CommentArea,
  args: { placeholder: "Deixe seu comentário" },
} satisfies Meta<typeof CommentArea>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComTexto: Story = { args: { defaultValue: "Gostei de como a luz chega do teto." } }
export const ComContador: Story = { args: { defaultValue: "A luz chega do teto.", maxLength: 280 } }
export const ComArquivos: Story = {
  args: {
    defaultValue: "Segue o rascunho.",
    files: [
      { id: "1", name: "capitulo-1.md" },
      { id: "2", name: "mapa-do-akwu.png" },
    ],
  },
}
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "Comentários fechados." } }
