import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ArrowRightIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

const meta = {
  title: "UI/Card",
  component: Card,
  args: { size: "default" },
  argTypes: { size: { control: "inline-radio", options: ["default", "sm"] } },
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle>Asa Temu</CardTitle>
      </CardHeader>
      <CardContent>
        A face fria do Akwu. A luz do teto chega lilás, e o Ngurui pulsa mais forte ali.
      </CardContent>
    </Card>
  ),
} satisfies Meta<typeof Card>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Pequeno: Story = { args: { size: "sm" } }

/* Todas as peças: descrição sob o título, ação no canto do cabeçalho e
   rodapé com o botão principal. Os botões são pílula de 44px (A11Y-01). */
export const Completo: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle>Asa Temu</CardTitle>
        <CardDescription>Luz lilás-fria, vinda do teto.</CardDescription>
        <CardAction>
          <Button variant="secundaria" size="icone" aria-label="Abrir Asa Temu">
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        A face fria do Akwu. A luz do teto chega lilás, e o Ngurui pulsa mais forte ali.
      </CardContent>
      <CardFooter>
        <Button>Ler no Mundo</Button>
      </CardFooter>
    </Card>
  ),
}
