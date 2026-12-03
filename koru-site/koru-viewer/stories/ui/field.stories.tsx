import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

/* Rótulo, controle, descrição e erro em uma peça. O erro usa o mesmo visual de UI/FieldErrorMessage. */
const meta = {
  title: "UI/Field",
  component: Field,
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
} satisfies Meta<typeof Field>
export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  render: (args) => (
    <Field {...args}>
      <FieldLabel htmlFor="nome">Nome da memória</FieldLabel>
      <Input id="nome" defaultValue="O azul que ficou" />
      <FieldDescription>Aparece na ficha e na busca.</FieldDescription>
    </Field>
  ),
}

export const ComErro: Story = {
  render: (args) => (
    <Field {...args} data-invalid="true">
      <FieldLabel htmlFor="nome-erro">Nome da memória</FieldLabel>
      <Input id="nome-erro" aria-invalid="true" aria-describedby="nome-erro-msg" />
      <FieldError id="nome-erro-msg">Escreva um nome para a memória.</FieldError>
    </Field>
  ),
}

export const ListaDeErros: Story = {
  render: (args) => (
    <Field {...args} data-invalid="true">
      <FieldLabel htmlFor="senha">Senha</FieldLabel>
      <Input id="senha" type="password" aria-invalid="true" />
      <FieldError errors={[{ message: "Use pelo menos 8 caracteres." }, { message: "Inclua um número." }]} />
    </Field>
  ),
}

export const Horizontal: Story = {
  render: (args) => (
    <Field {...args} orientation="horizontal">
      <Checkbox id="medicao" />
      <FieldContent>
        <FieldLabel htmlFor="medicao">Não contar minhas leituras</FieldLabel>
        <FieldDescription>Você pode mudar isso quando quiser.</FieldDescription>
      </FieldContent>
    </Field>
  ),
}

export const Grupo: Story = {
  render: () => (
    <form>
      <FieldSet>
        <FieldLegend>Escreva ao mundo</FieldLegend>
        <FieldDescription>Respondemos em até três dias.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="g-nome">Seu nome</FieldLabel>
            <Input id="g-nome" />
          </Field>
          <FieldSeparator>ou</FieldSeparator>
          <Field>
            <FieldLabel htmlFor="g-msg">Mensagem</FieldLabel>
            <Textarea id="g-msg" />
          </Field>
          <Field>
            <FieldTitle>Preferência</FieldTitle>
            <Button type="submit">Enviar</Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  ),
}

export const Desabilitado: Story = {
  render: (args) => (
    <Field {...args} data-disabled="true">
      <FieldLabel htmlFor="d-nome">Nome da memória</FieldLabel>
      <Input id="d-nome" disabled defaultValue="Bomi Veh solidificado" />
    </Field>
  ),
}
