import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"

/* react-hook-form com o visual do Korú; FormMessage usa o FieldErrorMessage (role="alert"). */
const meta: Meta = {
  title: "UI/Form",
  component: Form,
}
export default meta
type Story = StoryObj

type Campos = { nome: string; email: string }

function Exemplo({ comErro }: { comErro?: boolean }) {
  const form = useForm<Campos>({ defaultValues: { nome: "", email: comErro ? "sem-arroba" : "" } })
  const { setError } = form
  return (
    <Form {...form}>
      <form
        className="grid w-80 gap-4"
        onSubmit={form.handleSubmit(() => {})}
        ref={(el) => {
          if (el && comErro && !form.formState.errors.email) setError("email", { message: "Informe um e-mail válido." })
        }}
      >
        <FormField
          control={form.control}
          name="nome"
          rules={{ required: "Informe seu nome." }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input placeholder="Como devemos chamar você" {...field} />
              </FormControl>
              <FormDescription>Aparece só para você.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <Input type="email" placeholder="voce@exemplo.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Enviar</Button>
      </form>
    </Form>
  )
}

export const Padrao: Story = { render: () => <Exemplo /> }
export const ComErro: Story = { render: () => <Exemplo comErro /> }
