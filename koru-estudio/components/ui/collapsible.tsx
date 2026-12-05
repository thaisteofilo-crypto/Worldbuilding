"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Seção que abre e fecha sobre Radix Collapsible (aria-expanded e
 * aria-controls vêm do Radix; Enter e Espaço alternam). O conteúdo anima
 * altura e opacidade por transição CSS, não keyframes: abre em
 * duration-base com ease-emphasized e fecha em duration-fast com
 * ease-standard; fechado no meio, volta do ponto onde está. `exit-hold`
 * segura a desmontagem do Radix até o fim da saída. A duração leva `!`
 * porque o Radix zera a inline para medir (mesma razão do acordeão). Sem
 * interpolate-size (Safari, Firefox) a altura troca direto e só a opacidade
 * anima. Sob movimento reduzido, só fade de 150ms. Com `defaultOpen`/`open`
 * já no 1º render, o conteúdo entra sem animar (`data-initial` até a 1ª
 * troca de estado tira o @starting-style); daí em diante cada abertura anima.
 * O Trigger é só o primitivo: use `asChild` com um Button (alvo de 44px).
 */

const CONTENT = [
  "overflow-clip [interpolate-size:allow-keywords]",
  "transition-[height,opacity] duration-base! ease-emphasized motion-reduce:duration-fast! motion-reduce:ease-standard",
  "data-[state=closed]:h-0 data-[state=closed]:opacity-0 data-[state=closed]:duration-fast! data-[state=closed]:ease-standard",
  "data-[state=closed]:animate-[exit-hold_var(--duration-fast)_both]",
  "starting:not-data-initial:data-[state=open]:h-0 starting:not-data-initial:data-[state=open]:opacity-0",
].join(" ")

const InitialContext = React.createContext(false)

function Collapsible({
  className,
  open,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  // `initial` cai na 1ª troca de estado: pelo gatilho (onOpenChange) ou por
  // `open` controlado mudando de fora (ajuste no render, sem efeito).
  const [initial, setInitial] = React.useState(true)
  const [prevOpen, setPrevOpen] = React.useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    setInitial(false)
  }
  return (
    <InitialContext.Provider value={initial}>
      <CollapsiblePrimitive.Root
        data-slot="collapsible"
        className={cn("w-full", className)}
        open={open}
        onOpenChange={(next) => {
          setInitial(false)
          onOpenChange?.(next)
        }}
        {...props}
      />
    </InitialContext.Provider>
  )
}

function CollapsibleTrigger(props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return <CollapsiblePrimitive.CollapsibleTrigger data-slot="collapsible-trigger" {...props} />
}

function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  const initial = React.useContext(InitialContext)
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      data-initial={initial || undefined}
      className={cn(CONTENT, className)}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
