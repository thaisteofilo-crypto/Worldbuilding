"use client"

import * as React from "react"
import { MinusIcon } from "@phosphor-icons/react"
import { OTPInput, OTPInputContext } from "input-otp"

import { cn } from "@/lib/utils"

/*
 * Código de uso único (input-otp). Estrutura do legacy (base/input-otp.tsx):
 * InputOTP, Group, Slot, Separator. Trocas: casas de 48px com fio de tinta e
 * raio 6px (a mesma caixa do Input), fonte 16px mínimo (text-obra, sem zoom
 * no iOS); casa ativa ganha o fio interno de 2px (shadow-marcado); inválida,
 * shadow-erro. Cursor piscando por opacidade em 1s ease-in-out (a animação
 * `caret-blink` do legacy não existe aqui); parado sob reduced-motion.
 * Desabilitado: borda tracejada e fundo areia, sem opacity-50 (IDV-03).
 * O foco é a casa ativa, não anel do shadcn (A11Y-03).
 * `defaultValue`: o input-otp guarda o valor por conta própria e repassa
 * `defaultValue` ao <input> junto com `value` (o React reclama). Aqui ele vira
 * estado interno quando o componente não é controlado.
 */
function InputOTP({
  className,
  containerClassName,
  value,
  defaultValue,
  onChange,
  ...props
}: React.ComponentProps<typeof OTPInput> & { containerClassName?: string }) {
  const controlado = value !== undefined
  const [interno, setInterno] = React.useState(() => (defaultValue == null ? "" : String(defaultValue)))
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn("group/otp flex items-center gap-2", containerClassName)}
      className={cn("disabled:cursor-not-allowed", className)}
      value={controlado ? value : interno}
      onChange={(novo: string) => {
        if (!controlado) setInterno(novo)
        onChange?.(novo)
      }}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex items-center gap-1.5", className)} {...props} />
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & { index: number }) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex h-12 w-12 items-center justify-center rounded-sm border border-ink bg-paper font-sans text-obra text-ink",
        "transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
        "data-[active=true]:z-10 data-[active=true]:bg-mist-50 data-[active=true]:shadow-marcado",
        "aria-invalid:border-destaque aria-invalid:shadow-erro",
        "group-has-disabled/otp:border-dashed group-has-disabled/otp:bg-mist-100",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-5 w-px animate-pulse bg-ink motion-reduce:animate-none" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator(props: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusIcon aria-hidden="true" className="size-4 text-ink-muted" />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot }
