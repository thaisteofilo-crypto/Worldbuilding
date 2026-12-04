"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Abas sobre Radix (role=tablist/tab/tabpanel, setas movem o foco, Tab vai
 * ao painel). Estrutura do legacy (base/tabs.tsx): Tabs (horizontal|vertical),
 * TabsList (variante `underline`), TabsTrigger, TabsContent. Trocas: gatilhos
 * em pílula; aba ativa = bg-mist-200 + shadow-marcado, como o segmentado;
 * `underline` troca a pílula por um fio de tinta de 2px sob a aba ativa
 * (o traço cresce por escala, sem mudar a largura, IDV-07). Alvo ≥ 44px.
 * Sem anel de foco (contorno da base, A11Y-03). Desabilitado: tracejado.
 */
function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex gap-3 data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  underline = false,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { underline?: boolean }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={underline ? "line" : "default"}
      className={cn(
        "group/tabs-list inline-flex w-fit max-w-full items-center gap-2 overflow-x-auto bg-transparent text-ink",
        "group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch",
        "data-[variant=line]:gap-4 data-[variant=line]:overflow-visible",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "press centro-otico relative inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-ink bg-mist-100 px-4 font-sans text-ui font-medium text-ink",
        "transition-[background-color,box-shadow,border-color] duration-fast ease-suave",
        "hover:bg-mist-200 data-[state=active]:bg-mist-200 data-[state=active]:shadow-marcado",
        "group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start",
        "disabled:cursor-not-allowed disabled:border-dashed disabled:hover:bg-mist-100",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        // Variante `underline`: sem pílula, só o fio sob a aba ativa.
        "group-data-[variant=line]/tabs-list:rounded-full group-data-[variant=line]/tabs-list:border-transparent group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:shadow-none group-data-[variant=line]/tabs-list:hover:bg-mist-50",
        "group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:shadow-none",
        "group-data-[variant=line]/tabs-list:disabled:border-ink",
        "after:pointer-events-none after:absolute after:bg-ink after:scale-0 after:transition-transform after:duration-fast after:ease-out motion-reduce:after:transition-none",
        "group-data-[orientation=horizontal]/tabs:after:inset-x-4 group-data-[orientation=horizontal]/tabs:after:bottom-1 group-data-[orientation=horizontal]/tabs:after:h-0.5",
        "group-data-[orientation=vertical]/tabs:after:inset-y-3 group-data-[orientation=vertical]/tabs:after:left-1.5 group-data-[orientation=vertical]/tabs:after:w-0.5",
        "group-data-[variant=line]/tabs-list:data-[state=active]:after:scale-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("flex-1", className)} {...props} />
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
