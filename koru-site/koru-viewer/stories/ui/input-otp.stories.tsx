import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"

/* Código de uso único: casas de 48px com o fio e o raio do Input; casa ativa com fio interno. */
const meta: Meta = {
  title: "UI/InputOTP",
  component: InputOTP,
  args: { maxLength: 6, "aria-label": "Código de acesso" },
  render: (args) => (
    <InputOTP maxLength={6} aria-label="Código de acesso" {...(args as Record<string, unknown>)}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  ),
}
export default meta
type Story = StoryObj

export const Vazio: Story = {}
export const Preenchido: Story = { args: { defaultValue: "482916" } }
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "482" } }
export const Erro: Story = {
  render: (args) => (
    <InputOTP maxLength={6} aria-label="Código de acesso" {...(args as Record<string, unknown>)}>
      <InputOTPGroup>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <InputOTPSlot key={i} index={i} aria-invalid />
        ))}
      </InputOTPGroup>
    </InputOTP>
  ),
  args: { defaultValue: "123456" },
}
