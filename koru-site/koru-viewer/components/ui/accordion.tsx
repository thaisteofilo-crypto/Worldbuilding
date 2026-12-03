"use client"

import * as React from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { Accordion as AccordionPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Acordeão no padrão FAQ do switch-lit (05 §9.9): itens separados por fio
 * suave; pergunta em Hanken (text-obra) que acende o peso no hover; aberto
 * vira painel mist-50 (areia clara) com fio de tinta e raio 12 (fundo e
 * borda transicionam em 150ms); triângulo gira 180° em 200ms ease-out. O conteúdo abre em 200ms ease-in-out até a
 * altura `auto` e fecha em 150ms, por transição (não keyframes): fechado no
 * meio da abertura, volta do ponto onde está (app/globals.css, MOV-02).
 * Vários itens podem ficar abertos ao mesmo tempo.
 * UI-01 (centro óptico): a tinta da pergunta (quase toda em minúsculas) fica
 * abaixo do centro da linha; 12px em cima e 15px embaixo (em vez de 14/14)
 * sobem a linha 1,5px (medido com scripts/r6/r5-centro-optico.mjs: ≤ 1px), e o triângulo sobe mais 1px (translate, propriedade
 * separada do rotate) para alinhar com o centro do texto.
 * O gatilho tem o raio do item (rounded-md, linha de largura total): o
 * contorno de foco segue a curva, nunca um retângulo (FORM-01). No toque,
 * .press-grande encolhe a linha para 0.98 e cor e fundo trocam em 150ms
 * ease (MOV-01).
 * Teclado (Radix): Tab entre gatilhos, Enter/Espaço abre e fecha, setas
 * sobem e descem, Home/End vão ao primeiro e ao último. Item desabilitado:
 * fio tracejado (como o Input desabilitado), cursor de bloqueio e o peso
 * não acende (sem opacidade, IDV-03).
 * Estrutura do @overlens/legacy-components/core/accordion (Root, Item,
 * Trigger, Content); o caret gira 180° (não o ícone à direita do legacy) e o
 * Root é sempre `multiple`, API do Korú mantida.
 */
type AccordionProps = Omit<React.ComponentProps<typeof AccordionPrimitive.Root>, "type" | "defaultValue" | "value" | "onValueChange"> & {
  defaultValue?: string[]
  value?: string[]
  onValueChange?: (value: string[]) => void
}

function Accordion({ className, ...props }: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      type="multiple"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "rounded-md border border-transparent border-b-mist-200 transition-[background-color,border-color] duration-150 ease-suave",
        "data-[state=open]:border-ink data-[state=open]:bg-mist-50",
        "data-[disabled]:border-dashed",
        className
      )}
      {...props}
    />
  )
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "press-grande group flex min-h-11 flex-1 items-center justify-between gap-4 rounded-md px-3 pt-3 pb-[15px] text-left font-serif text-obra",
          "disabled:cursor-not-allowed",
          className
        )}
        {...props}
      >
        <span className="wght-hover group-data-[disabled]:[font-variation-settings:'wght'_400]!">{children}</span>
        <CaretDownIcon
          aria-hidden="true"
          weight="fill"
          className="pointer-events-none size-3 shrink-0 -translate-y-px transition-[rotate] duration-200 ease-out group-data-[state=open]:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  // Só anima depois do 1º quadro: o item que já nasce aberto não cresce no carregamento.
  const [pronto, setPronto] = React.useState(false)
  React.useEffect(() => {
    const quadro = requestAnimationFrame(() => setPronto(true))
    return () => cancelAnimationFrame(quadro)
  }, [])
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      data-pronto={pronto ? "" : undefined}
      className="overflow-hidden"
      {...props}
    >
      <div className={cn("max-w-[664px] px-3 pb-4 font-serif text-obra", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
