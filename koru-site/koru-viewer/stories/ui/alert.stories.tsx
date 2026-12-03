import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from "@phosphor-icons/react"

import { expect, within } from "storybook/test"

import {
  Alert,
  AlertAction,
  AlertActions,
  AlertClose,
  AlertDescription,
  AlertHeader,
  AlertIcon,
  AlertTitle,
} from "@/components/ui/alert"

/*
 * Aviso fixo na página. A cor não diz o estado sozinha: o título e a forma
 * do ícone dizem. Só `destructive` é role="alert"; os outros, role="status".
 */
const meta = {
  title: "UI/Alert",
  component: Alert,
  argTypes: { variant: { control: "select", options: ["default", "info", "success", "warning", "destructive"] } },
  args: { variant: "info" },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
  render: (args) => (
    <Alert {...args}>
      <AlertHeader>
        <AlertIcon>
          <InfoIcon />
        </AlertIcon>
        <AlertTitle>O capítulo foi atualizado</AlertTitle>
        <AlertClose />
      </AlertHeader>
      <AlertDescription>Sua posição de leitura foi guardada e segue de onde você parou.</AlertDescription>
    </Alert>
  ),
} satisfies Meta<typeof Alert>
export default meta
type Story = StoryObj<typeof meta>

export const Informacao: Story = {
  name: "Informação",
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toBeInTheDocument()
  },
}
export const Sucesso: Story = {
  args: { variant: "success" },
  render: (args) => (
    <Alert {...args}>
      <AlertHeader>
        <AlertIcon>
          <CheckCircleIcon />
        </AlertIcon>
        <AlertTitle>Conto publicado</AlertTitle>
      </AlertHeader>
      <AlertDescription>Ele já aparece na lista de contos.</AlertDescription>
    </Alert>
  ),
}
export const Atencao: Story = {
  name: "Atenção",
  args: { variant: "warning" },
  render: (args) => (
    <Alert {...args}>
      <AlertHeader>
        <AlertIcon>
          <WarningIcon />
        </AlertIcon>
        <AlertTitle>Rascunho sem revisão</AlertTitle>
      </AlertHeader>
      <AlertDescription>Revise antes de publicar.</AlertDescription>
    </Alert>
  ),
}
export const Erro: Story = {
  args: { variant: "destructive" },
  render: (args) => (
    <Alert {...args}>
      <AlertHeader>
        <AlertIcon>
          <WarningCircleIcon />
        </AlertIcon>
        <AlertTitle>Não deu para salvar</AlertTitle>
      </AlertHeader>
      <AlertDescription>A conexão caiu no meio do envio. Tente de novo.</AlertDescription>
      <AlertActions>
        <AlertAction>Tentar de novo</AlertAction>
        <AlertAction variant="secondary">Agora não</AlertAction>
      </AlertActions>
    </Alert>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toBeInTheDocument()
  },
}
