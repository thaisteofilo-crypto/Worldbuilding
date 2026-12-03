"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Seção que abre e fecha sobre Radix Collapsible (aria-expanded e
 * aria-controls vêm do Radix; Enter e Espaço alternam). Estrutura do
 * @overlens/legacy-components/core/collapsible (Root, Trigger, Content com
 * data-slot). O conteúdo anima altura e opacidade por transição CSS, não
 * keyframes (a classe animate-collapsible do legacy não existe aqui):
 * abre em 200ms ease-in-out e fecha em 150ms ease-out; fechado no meio,
 * volta do ponto onde está. `koru-espera` segura a desmontagem do Radix
 * até o fim da saída. A duração leva `!` porque o Radix zera a inline para
 * medir (mesma razão do acordeão). Sem interpolate-size (Safari, Firefox) a altura troca
 * direto e só a opacidade anima. Sob reduced-motion, só fade de 150ms.
 * O Trigger é só o primitivo: use `asChild` com um Button (alvo de 44px).
 */

const CONTEUDO = [
  "overflow-clip [interpolate-size:allow-keywords]",
  "transition-[height,opacity] duration-base! ease-in-out motion-reduce:duration-fast! motion-reduce:ease-out",
  "data-[state=closed]:h-0 data-[state=closed]:opacity-0 data-[state=closed]:duration-fast! data-[state=closed]:ease-out",
  "data-[state=closed]:animate-[koru-espera_var(--duration-fast)_both]",
  "starting:data-[state=open]:h-0 starting:data-[state=open]:opacity-0",
].join(" ")

function Collapsible({ className, ...props }: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" className={cn("w-full", className)} {...props} />
}

function CollapsibleTrigger(props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return <CollapsiblePrimitive.CollapsibleTrigger data-slot="collapsible-trigger" {...props} />
}

function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      className={cn(CONTEUDO, className)}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
