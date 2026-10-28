"use client"

import * as React from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { Accordion as AccordionPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Acordeão no padrão FAQ do switch-lit (05 §9.9): itens separados por fio
 * suave; pergunta em serifa que acende o peso no hover; aberto vira painel
 * #F0F3EE com raio 12; triângulo de 10×5 gira 180° em 150ms.
 * Vários itens podem ficar abertos ao mesmo tempo.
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
        "border-b border-mist-200 data-[state=open]:rounded-md data-[state=open]:border data-[state=open]:bg-mist-50",
        className
      )}
      {...props}
    />
  )
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex min-h-11 flex-1 items-center justify-between gap-4 px-3 py-3.5 text-left font-serif text-obra",
          className
        )}
        {...props}
      >
        <span className="wght-hover">{children}</span>
        <CaretDownIcon
          aria-hidden="true"
          weight="fill"
          className="size-3 shrink-0 transition-transform duration-150 ease-[ease] group-data-[state=open]:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="overflow-hidden" {...props}>
      <div className={cn("max-w-[664px] px-3 pb-4 font-serif text-obra", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
